const asyncHandler = require('express-async-handler');
const Expense = require('../models/expenseModel');
const User = require('../models/userModel');

// @desc    Get all expenses for a user
// @route   GET /api/expenses
// @access  Private
const getExpenses = asyncHandler(async (req, res) => {
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 });
    res.json(expenses);
});

// @desc    Create a new expense
// @route   POST /api/expenses
// @access  Private
const createExpense = asyncHandler(async (req, res) => {
    const { title, amount, category, date, description } = req.body;

    if (!title || !amount || !category) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const expense = await Expense.create({
        user: req.user._id,
        title,
        amount,
        category,
        date: date || Date.now(),
        description
    });

    // Update user balance
    const user = await User.findById(req.user._id);
    if (user) {
        user.balance -= Number(amount);
        await user.save();
    }

    res.status(201).json(expense);
});

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
// @access  Private
const deleteExpense = asyncHandler(async (req, res) => {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
        res.status(404);
        throw new Error('Expense not found');
    }

    // Check for user
    if (!req.user) {
        res.status(401);
        throw new Error('User not found');
    }

    // Make sure the logged in user matches the expense user
    if (expense.user.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    // Restore balance
    const user = await User.findById(req.user._id);
    if (user) {
        user.balance += Number(expense.amount);
        await user.save();
    }

    await expense.deleteOne();

    res.json({ id: req.params.id });
});

// @desc    Get average monthly expenditure for a user
// @route   GET /api/expenses/average-monthly
// @access  Private
const getAverageMonthlyExpenditure = asyncHandler(async (req, res) => {
    const expenses = await Expense.find({ user: req.user._id });
    
    if (expenses.length === 0) {
        return res.json({ averageMonthlyExpenditure: 0, totalExpenses: 0, monthsTracked: 0 });
    }

    // Group expenses by month
    const expensesByMonth = {};
    let totalExpenditure = 0;
    
    expenses.forEach(expense => {
        const date = new Date(expense.date);
        const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
        
        if (!expensesByMonth[monthKey]) {
            expensesByMonth[monthKey] = 0;
        }
        expensesByMonth[monthKey] += expense.amount;
        totalExpenditure += expense.amount;
    });

    const monthsTracked = Object.keys(expensesByMonth).length;
    const averageMonthlyExpenditure = monthsTracked > 0 ? Math.round(totalExpenditure / monthsTracked) : 0;

    res.json({
        averageMonthlyExpenditure,
        totalExpenses: totalExpenditure,
        monthsTracked
    });
});

// @desc    Get expense statistics
// @route   GET /api/expenses/stats
// @access  Private
const getExpenseStats = asyncHandler(async (req, res) => {
    const { year, month } = req.query;
    const userId = req.user._id;
    
    let matchStage = { user: userId };
    
    if (year && month) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);
        matchStage.date = { $gte: startDate, $lte: endDate };
    } else if (year) {
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31, 23, 59, 59);
        matchStage.date = { $gte: startDate, $lte: endDate };
    }

    // Category breakdown
    const categoryBreakdown = await Expense.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: '$category',
                total: { $sum: '$amount' },
                count: { $sum: 1 },
                avgTransaction: { $avg: '$amount' }
            }
        },
        { $sort: { total: -1 } }
    ]);

    // Daily breakdown for current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const dailyBreakdown = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startOfMonth }
            }
        },
        {
            $group: {
                _id: { $dayOfMonth: '$date' },
                total: { $sum: '$amount' }
            }
        },
        { $sort: { '_id': 1 } }
    ]);

    // Monthly trend (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
    
    const monthlyTrend = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: twelveMonthsAgo }
            }
        },
        {
            $group: {
                _id: { 
                    year: { $year: '$date' },
                    month: { $month: '$date' }
                },
                total: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Total
    const totalResult = await Expense.aggregate([
        { $match: matchStage },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
        total: totalResult[0]?.total || 0,
        categoryBreakdown,
        dailyBreakdown,
        monthlyTrend: monthlyTrend.map(m => ({
            month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
            total: m.total,
            count: m.count
        }))
    });
});

// @desc    Get cost ranking
// @route   GET /api/expenses/ranking
// @access  Private
const getCostRanking = asyncHandler(async (req, res) => {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const ranking = await Expense.aggregate([
        { 
            $match: { 
                user: req.user._id,
                date: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: '$title',
                total: { $sum: '$amount' },
                count: { $sum: 1 },
                category: { $first: '$category' }
            }
        },
        { $sort: { total: -1 } },
        { $limit: 30 }
    ]);

    res.json(ranking);
});

module.exports = {
    getExpenses,
    createExpense,
    deleteExpense,
    getAverageMonthlyExpenditure,
    getExpenseStats,
    getCostRanking
};

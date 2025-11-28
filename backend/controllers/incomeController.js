const asyncHandler = require('express-async-handler');
const Income = require('../models/incomeModel');
const User = require('../models/userModel');

// @desc    Get all income for a user
// @route   GET /api/income
// @access  Private
const getIncome = asyncHandler(async (req, res) => {
    const { startDate, endDate, category } = req.query;
    
    let query = { user: req.user._id };
    
    if (startDate && endDate) {
        query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    
    if (category) {
        query.category = category;
    }
    
    const income = await Income.find(query).sort({ date: -1 });
    res.json(income);
});

// @desc    Create income entry
// @route   POST /api/income
// @access  Private
const createIncome = asyncHandler(async (req, res) => {
    const { title, amount, category, type, frequency, date, description } = req.body;

    if (!title || !amount || !category) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const income = await Income.create({
        user: req.user._id,
        title,
        amount,
        category,
        type: type || 'one-time',
        frequency: frequency || 'one-time',
        date: date || Date.now(),
        description
    });

    // Update user balance
    const user = await User.findById(req.user._id);
    if (user) {
        user.balance += Number(amount);
        await user.save();
    }

    res.status(201).json(income);
});

// @desc    Delete income
// @route   DELETE /api/income/:id
// @access  Private
const deleteIncome = asyncHandler(async (req, res) => {
    const income = await Income.findById(req.params.id);

    if (!income) {
        res.status(404);
        throw new Error('Income not found');
    }

    if (income.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    // Revert balance
    const user = await User.findById(req.user._id);
    if (user) {
        user.balance -= Number(income.amount);
        await user.save();
    }

    await income.deleteOne();
    res.json({ id: req.params.id });
});

// @desc    Get income statistics
// @route   GET /api/income/stats
// @access  Private
const getIncomeStats = asyncHandler(async (req, res) => {
    const { year, month } = req.query;
    
    const matchStage = { user: req.user._id };
    
    if (year) {
        const startOfYear = new Date(year, 0, 1);
        const endOfYear = new Date(year, 11, 31, 23, 59, 59);
        matchStage.date = { $gte: startOfYear, $lte: endOfYear };
    }

    // Monthly breakdown
    const monthlyIncome = await Income.aggregate([
        { $match: matchStage },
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
        { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]);

    // Category breakdown
    const categoryBreakdown = await Income.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: '$category',
                total: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { total: -1 } }
    ]);

    // Total income
    const totalResult = await Income.aggregate([
        { $match: matchStage },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Average monthly income
    const avgMonthly = monthlyIncome.length > 0 
        ? monthlyIncome.reduce((sum, m) => sum + m.total, 0) / monthlyIncome.length 
        : 0;

    res.json({
        totalIncome: totalResult[0]?.total || 0,
        averageMonthly: Math.round(avgMonthly),
        monthlyBreakdown: monthlyIncome,
        categoryBreakdown,
        monthsTracked: monthlyIncome.length
    });
});

// @desc    Get income trends (for charts)
// @route   GET /api/income/trends
// @access  Private
const getIncomeTrends = asyncHandler(async (req, res) => {
    const { months = 12 } = req.query;
    
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const trends = await Income.aggregate([
        { 
            $match: { 
                user: req.user._id,
                date: { $gte: startDate }
            } 
        },
        {
            $group: {
                _id: { 
                    year: { $year: '$date' },
                    month: { $month: '$date' }
                },
                total: { $sum: '$amount' },
                recurring: {
                    $sum: { $cond: [{ $eq: ['$type', 'recurring'] }, '$amount', 0] }
                },
                oneTime: {
                    $sum: { $cond: [{ $eq: ['$type', 'one-time'] }, '$amount', 0] }
                }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json(trends);
});

module.exports = {
    getIncome,
    createIncome,
    deleteIncome,
    getIncomeStats,
    getIncomeTrends
};

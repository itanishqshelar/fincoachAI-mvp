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

module.exports = {
    getExpenses,
    createExpense,
    deleteExpense,
    getAverageMonthlyExpenditure
};

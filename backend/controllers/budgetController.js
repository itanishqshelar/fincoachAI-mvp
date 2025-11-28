const asyncHandler = require('express-async-handler');
const Budget = require('../models/budgetModel');
const Expense = require('../models/expenseModel');

// @desc    Get all budgets for user
// @route   GET /api/budgets
// @access  Private
const getBudgets = asyncHandler(async (req, res) => {
    const budgets = await Budget.find({ user: req.user._id });
    res.json(budgets);
});

// @desc    Create a budget
// @route   POST /api/budgets
// @access  Private
const createBudget = asyncHandler(async (req, res) => {
    const { category, limit, period } = req.body;

    // Check if budget for this category already exists
    const existingBudget = await Budget.findOne({ 
        user: req.user._id, 
        category 
    });

    if (existingBudget) {
        // Update existing budget
        existingBudget.limit = limit;
        existingBudget.period = period;
        existingBudget.isActive = true;
        const updatedBudget = await existingBudget.save();
        res.json(updatedBudget);
    } else {
        // Create new budget
        const budget = await Budget.create({
            user: req.user._id,
            category,
            limit,
            period
        });
        res.status(201).json(budget);
    }
});

// @desc    Update a budget
// @route   PUT /api/budgets/:id
// @access  Private
const updateBudget = asyncHandler(async (req, res) => {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
        res.status(404);
        throw new Error('Budget not found');
    }

    if (budget.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    budget.limit = req.body.limit || budget.limit;
    budget.period = req.body.period || budget.period;
    budget.isActive = req.body.isActive !== undefined ? req.body.isActive : budget.isActive;

    const updatedBudget = await budget.save();
    res.json(updatedBudget);
});

// @desc    Delete a budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = asyncHandler(async (req, res) => {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
        res.status(404);
        throw new Error('Budget not found');
    }

    if (budget.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    await budget.deleteOne();
    res.json({ message: 'Budget removed' });
});

// @desc    Get budget status with spending
// @route   GET /api/budgets/status
// @access  Private
const getBudgetStatus = asyncHandler(async (req, res) => {
    const budgets = await Budget.find({ user: req.user._id, isActive: true });
    
    // Get current month's start and end
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Get expenses for current month
    const expenses = await Expense.find({
        user: req.user._id,
        date: { $gte: startOfMonth, $lte: endOfMonth }
    });

    // Calculate spending per category
    const spendingByCategory = expenses.reduce((acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
        return acc;
    }, {});

    // Combine budget with spending
    const budgetStatus = budgets.map(budget => ({
        _id: budget._id,
        category: budget.category,
        limit: budget.limit,
        period: budget.period,
        spent: spendingByCategory[budget.category] || 0,
        remaining: budget.limit - (spendingByCategory[budget.category] || 0),
        percentUsed: Math.round(((spendingByCategory[budget.category] || 0) / budget.limit) * 100)
    }));

    res.json(budgetStatus);
});

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget, getBudgetStatus };

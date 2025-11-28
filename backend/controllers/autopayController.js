const asyncHandler = require('express-async-handler');
const Autopay = require('../models/autopayModel');
const Expense = require('../models/expenseModel');
const User = require('../models/userModel');

// @desc    Get all autopays for user
// @route   GET /api/autopay
// @access  Private
const getAutopays = asyncHandler(async (req, res) => {
    const autopays = await Autopay.find({ user: req.user._id }).sort({ nextDueDate: 1 });
    res.json(autopays);
});

// @desc    Create an autopay
// @route   POST /api/autopay
// @access  Private
const createAutopay = asyncHandler(async (req, res) => {
    const { title, amount, category, frequency, nextDueDate, description } = req.body;

    const autopay = await Autopay.create({
        user: req.user._id,
        title,
        amount,
        category,
        frequency,
        nextDueDate,
        description
    });

    res.status(201).json(autopay);
});

// @desc    Update an autopay
// @route   PUT /api/autopay/:id
// @access  Private
const updateAutopay = asyncHandler(async (req, res) => {
    const autopay = await Autopay.findById(req.params.id);

    if (!autopay) {
        res.status(404);
        throw new Error('Autopay not found');
    }

    if (autopay.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    autopay.title = req.body.title || autopay.title;
    autopay.amount = req.body.amount || autopay.amount;
    autopay.category = req.body.category || autopay.category;
    autopay.frequency = req.body.frequency || autopay.frequency;
    autopay.nextDueDate = req.body.nextDueDate || autopay.nextDueDate;
    autopay.description = req.body.description !== undefined ? req.body.description : autopay.description;
    autopay.isActive = req.body.isActive !== undefined ? req.body.isActive : autopay.isActive;

    const updatedAutopay = await autopay.save();
    res.json(updatedAutopay);
});

// @desc    Delete an autopay
// @route   DELETE /api/autopay/:id
// @access  Private
const deleteAutopay = asyncHandler(async (req, res) => {
    const autopay = await Autopay.findById(req.params.id);

    if (!autopay) {
        res.status(404);
        throw new Error('Autopay not found');
    }

    if (autopay.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    await autopay.deleteOne();
    res.json({ message: 'Autopay removed' });
});

// @desc    Process due autopays (creates expenses and deducts from balance)
// @route   POST /api/autopay/process
// @access  Private
const processAutopays = asyncHandler(async (req, res) => {
    const now = new Date();
    
    // Find all active autopays that are due
    const dueAutopays = await Autopay.find({
        user: req.user._id,
        isActive: true,
        nextDueDate: { $lte: now }
    });

    const user = await User.findById(req.user._id);
    let processedCount = 0;
    const processedItems = [];

    for (const autopay of dueAutopays) {
        // Create expense entry
        const expense = await Expense.create({
            user: req.user._id,
            title: `${autopay.title} (Autopay)`,
            amount: autopay.amount,
            category: autopay.category,
            date: now,
            description: autopay.description || `Automatic payment for ${autopay.title}`
        });

        // Deduct from balance
        user.balance -= autopay.amount;

        // Calculate next due date
        let nextDue = new Date(autopay.nextDueDate);
        switch (autopay.frequency) {
            case 'daily':
                nextDue.setDate(nextDue.getDate() + 1);
                break;
            case 'weekly':
                nextDue.setDate(nextDue.getDate() + 7);
                break;
            case 'monthly':
                nextDue.setMonth(nextDue.getMonth() + 1);
                break;
            case 'yearly':
                nextDue.setFullYear(nextDue.getFullYear() + 1);
                break;
        }

        autopay.lastProcessedDate = now;
        autopay.nextDueDate = nextDue;
        await autopay.save();

        processedItems.push({
            title: autopay.title,
            amount: autopay.amount,
            nextDueDate: nextDue
        });
        processedCount++;
    }

    await user.save();

    res.json({
        message: `Processed ${processedCount} autopay(s)`,
        processed: processedItems,
        newBalance: user.balance
    });
});

module.exports = { getAutopays, createAutopay, updateAutopay, deleteAutopay, processAutopays };

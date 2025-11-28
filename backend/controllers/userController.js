const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');
const generateToken = require('../utils/generateToken');

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            balance: user.balance,
            monthlyIncome: user.monthlyIncome,
            savingsGoal: user.savingsGoal,
            token: generateToken(user._id),
        });
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    const user = await User.create({
        name,
        email,
        password,
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            balance: user.balance,
            monthlyIncome: user.monthlyIncome,
            savingsGoal: user.savingsGoal,
            token: generateToken(user._id),
        });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            balance: user.balance,
            monthlyIncome: user.monthlyIncome,
            savingsGoal: user.savingsGoal,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Get user financial settings
// @route   GET /api/users/financial-settings
// @access  Private
const getFinancialSettings = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            balance: user.balance,
            monthlyIncome: user.monthlyIncome,
            savingsGoal: user.savingsGoal,
            currency: user.currency || 'INR'
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Update user financial settings
// @route   PUT /api/users/financial-settings
// @access  Private
const updateFinancialSettings = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.balance = req.body.balance !== undefined ? req.body.balance : user.balance;
        user.monthlyIncome = req.body.monthlyIncome !== undefined ? req.body.monthlyIncome : user.monthlyIncome;
        user.savingsGoal = req.body.savingsGoal !== undefined ? req.body.savingsGoal : user.savingsGoal;
        user.currency = req.body.currency || user.currency;

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            isAdmin: updatedUser.isAdmin,
            balance: updatedUser.balance,
            monthlyIncome: updatedUser.monthlyIncome,
            savingsGoal: updatedUser.savingsGoal,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Add income to balance
// @route   POST /api/users/add-income
// @access  Private
const addIncome = asyncHandler(async (req, res) => {
    const { amount, description } = req.body;
    const user = await User.findById(req.user._id);

    if (user) {
        user.balance += amount;
        const updatedUser = await user.save();

        res.json({
            message: 'Income added successfully',
            balance: updatedUser.balance,
            addedAmount: amount
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Update user profile (name)
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.name = req.body.name || user.name;
        
        // Only update email if provided and user is not using Google auth
        if (req.body.email && user.authProvider !== 'google') {
            const emailExists = await User.findOne({ email: req.body.email, _id: { $ne: user._id } });
            if (emailExists) {
                res.status(400);
                throw new Error('Email already in use');
            }
            user.email = req.body.email;
        }

        const updatedUser = await User.findByIdAndUpdate(
            user._id,
            { $set: { name: user.name, email: user.email } },
            { new: true }
        );

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            avatar: updatedUser.avatar,
            isAdmin: updatedUser.isAdmin,
            balance: updatedUser.balance,
            monthlyIncome: updatedUser.monthlyIncome,
            savingsGoal: updatedUser.savingsGoal,
            authProvider: updatedUser.authProvider
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

module.exports = { authUser, registerUser, getUserProfile, getFinancialSettings, updateFinancialSettings, addIncome, updateUserProfile };

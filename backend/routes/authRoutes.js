const express = require('express');
const router = express.Router();
const passport = require('passport');
const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');
const generateToken = require('../utils/generateToken');

// @desc    Auth with Google (redirect to Google)
// @route   GET /api/auth/google
// @access  Public
router.get('/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

// @desc    Google auth callback
// @route   GET /api/auth/google/callback
// @access  Public
router.get('/google/callback',
    passport.authenticate('google', { 
        failureRedirect: 'http://localhost:5173/login?error=auth_failed',
        session: false 
    }),
    (req, res) => {
        // Generate JWT token for the user
        const token = generateToken(req.user._id);
        
        // Redirect to frontend with token
        res.redirect(`http://localhost:5173/auth/callback?token=${token}&userId=${req.user._id}`);
    }
);

// @desc    Verify Google token from frontend and return user data
// @route   POST /api/auth/google/verify
// @access  Public
router.post('/google/verify', asyncHandler(async (req, res) => {
    const { credential } = req.body;

    if (!credential) {
        res.status(400);
        throw new Error('No credential provided');
    }

    try {
        // Decode the Google JWT token
        const { OAuth2Client } = require('google-auth-library');
        const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
        
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        
        const payload = ticket.getPayload();
        const { sub: googleId, email, name, picture } = payload;

        // Check if user exists with this Google ID
        let user = await User.findOne({ googleId });
        let isNewUser = false;

        if (!user) {
            // Check if user exists with same email (local account)
            user = await User.findOne({ email });

            if (user) {
                // Link Google account to existing local account
                user.googleId = googleId;
                user.avatar = picture;
                if (user.authProvider === 'local') {
                    user.authProvider = 'google';
                }
                await User.updateOne(
                    { _id: user._id },
                    { $set: { googleId, avatar: picture, authProvider: 'google' } }
                );
            } else {
                // Create new user - use Google name initially
                user = await User.create({
                    name: name || 'New User',
                    email,
                    googleId,
                    avatar: picture,
                    authProvider: 'google',
                    balance: 0,
                    monthlyIncome: 0,
                    currency: 'INR'
                });
                isNewUser = true;
            }
        }

        // Generate JWT token
        const token = generateToken(user._id);

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            isAdmin: user.isAdmin,
            balance: user.balance,
            monthlyIncome: user.monthlyIncome,
            savingsGoal: user.savingsGoal,
            authProvider: user.authProvider,
            isNewUser,
            token
        });
    } catch (error) {
        console.error('Google verification error:', error);
        res.status(401);
        throw new Error('Invalid Google token');
    }
}));

// @desc    Get user by token (for auth callback)
// @route   GET /api/auth/user/:userId
// @access  Public (but requires valid token)
router.get('/user/:userId', asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.userId);

    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            isAdmin: user.isAdmin,
            balance: user.balance,
            monthlyIncome: user.monthlyIncome,
            savingsGoal: user.savingsGoal,
            authProvider: user.authProvider
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
}));

module.exports = router;

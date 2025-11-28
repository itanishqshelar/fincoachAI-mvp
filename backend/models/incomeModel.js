const mongoose = require('mongoose');

const incomeSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    title: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Salary', 'Freelance', 'Business', 'Investments', 'Rental', 'Dividends', 'Bonus', 'Gift', 'Refund', 'Other']
    },
    type: {
        type: String,
        required: true,
        enum: ['recurring', 'one-time'],
        default: 'one-time'
    },
    frequency: {
        type: String,
        enum: ['weekly', 'bi-weekly', 'monthly', 'quarterly', 'yearly', 'one-time'],
        default: 'one-time'
    },
    date: {
        type: Date,
        default: Date.now
    },
    description: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Income = mongoose.model('Income', incomeSchema);

module.exports = Income;

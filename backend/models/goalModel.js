const mongoose = require('mongoose');

const goalSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: true
    },
    targetAmount: {
        type: Number,
        required: true
    },
    currentAmount: {
        type: Number,
        default: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['Emergency Fund', 'Retirement', 'House', 'Car', 'Education', 'Travel', 'Wedding', 'Investment', 'Debt Payoff', 'Other']
    },
    priority: {
        type: String,
        enum: ['High', 'Medium', 'Low'],
        default: 'Medium'
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    targetDate: {
        type: Date,
        required: true
    },
    monthlyContribution: {
        type: Number,
        default: 0
    },
    // Track contributions over time
    contributions: [{
        date: Date,
        amount: Number,
        note: String
    }],
    color: {
        type: String,
        default: '#3B82F6'
    },
    isCompleted: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Virtual for progress percentage
goalSchema.virtual('progressPercent').get(function() {
    return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
});

// Virtual for remaining amount
goalSchema.virtual('remainingAmount').get(function() {
    return Math.max(this.targetAmount - this.currentAmount, 0);
});

// Virtual for months remaining
goalSchema.virtual('monthsRemaining').get(function() {
    const now = new Date();
    const target = new Date(this.targetDate);
    const months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
    return Math.max(months, 0);
});

goalSchema.set('toJSON', { virtuals: true });

const Goal = mongoose.model('Goal', goalSchema);

module.exports = Goal;

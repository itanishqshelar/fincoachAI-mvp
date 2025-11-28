const mongoose = require('mongoose');

const debtSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true,
        enum: ['Mortgage', 'Car Loan', 'Personal Loan', 'Credit Card', 'Student Loan', 'Business Loan', 'Consumer Credit', 'Other']
    },
    principalAmount: {
        type: Number,
        required: true
    },
    currentBalance: {
        type: Number,
        required: true
    },
    interestRate: {
        type: Number,
        required: true
    },
    minimumPayment: {
        type: Number,
        required: true
    },
    dueDate: {
        type: Number, // Day of month (1-31)
        required: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date
    },
    lender: {
        type: String
    },
    // Payment history
    payments: [{
        date: Date,
        amount: Number,
        principalPaid: Number,
        interestPaid: Number
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    creditLimit: {
        type: Number // For credit cards
    }
}, {
    timestamps: true
});

// Virtual for amount paid
debtSchema.virtual('amountPaid').get(function() {
    return this.principalAmount - this.currentBalance;
});

// Virtual for payoff percentage
debtSchema.virtual('payoffPercent').get(function() {
    return ((this.principalAmount - this.currentBalance) / this.principalAmount) * 100;
});

debtSchema.set('toJSON', { virtuals: true });

const Debt = mongoose.model('Debt', debtSchema);

module.exports = Debt;

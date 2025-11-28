const mongoose = require('mongoose');

const investmentSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: true
    },
    symbol: {
        type: String
    },
    type: {
        type: String,
        required: true,
        enum: ['Stocks', 'Mutual Funds', 'ETF', 'Bonds', 'Fixed Deposit', 'PPF', 'NPS', 'Gold', 'Real Estate', 'Crypto', 'Other']
    },
    category: {
        type: String,
        required: true,
        enum: ['Large Cap', 'Mid Cap', 'Small Cap', 'Debt', 'Hybrid', 'Index', 'Sectoral', 'International', 'Commodity', 'Other']
    },
    purchasePrice: {
        type: Number,
        required: true
    },
    currentPrice: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        default: 1
    },
    purchaseDate: {
        type: Date,
        required: true
    },
    // For tracking historical values
    priceHistory: [{
        date: Date,
        price: Number
    }],
    dividends: [{
        date: Date,
        amount: Number
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Virtual for total investment value
investmentSchema.virtual('totalValue').get(function() {
    return this.currentPrice * this.quantity;
});

// Virtual for profit/loss
investmentSchema.virtual('profitLoss').get(function() {
    return (this.currentPrice - this.purchasePrice) * this.quantity;
});

// Virtual for profit/loss percentage
investmentSchema.virtual('profitLossPercent').get(function() {
    return ((this.currentPrice - this.purchasePrice) / this.purchasePrice) * 100;
});

investmentSchema.set('toJSON', { virtuals: true });

const Investment = mongoose.model('Investment', investmentSchema);

module.exports = Investment;

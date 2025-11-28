const asyncHandler = require('express-async-handler');
const Investment = require('../models/investmentModel');

// @desc    Get all investments
// @route   GET /api/investments
// @access  Private
const getInvestments = asyncHandler(async (req, res) => {
    const investments = await Investment.find({ user: req.user._id, isActive: true });
    res.json(investments);
});

// @desc    Create investment
// @route   POST /api/investments
// @access  Private
const createInvestment = asyncHandler(async (req, res) => {
    const { name, symbol, type, category, purchasePrice, currentPrice, quantity, purchaseDate } = req.body;

    if (!name || !type || !category || !purchasePrice || !currentPrice || !purchaseDate) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const investment = await Investment.create({
        user: req.user._id,
        name,
        symbol,
        type,
        category,
        purchasePrice,
        currentPrice,
        quantity: quantity || 1,
        purchaseDate,
        priceHistory: [{ date: new Date(), price: currentPrice }]
    });

    res.status(201).json(investment);
});

// @desc    Update investment
// @route   PUT /api/investments/:id
// @access  Private
const updateInvestment = asyncHandler(async (req, res) => {
    const investment = await Investment.findById(req.params.id);

    if (!investment) {
        res.status(404);
        throw new Error('Investment not found');
    }

    if (investment.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    // Update price and add to history
    if (req.body.currentPrice && req.body.currentPrice !== investment.currentPrice) {
        investment.priceHistory.push({
            date: new Date(),
            price: req.body.currentPrice
        });
    }

    Object.assign(investment, req.body);
    const updatedInvestment = await investment.save();
    res.json(updatedInvestment);
});

// @desc    Delete investment
// @route   DELETE /api/investments/:id
// @access  Private
const deleteInvestment = asyncHandler(async (req, res) => {
    const investment = await Investment.findById(req.params.id);

    if (!investment) {
        res.status(404);
        throw new Error('Investment not found');
    }

    if (investment.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    await investment.deleteOne();
    res.json({ id: req.params.id });
});

// @desc    Get portfolio summary
// @route   GET /api/investments/portfolio
// @access  Private
const getPortfolioSummary = asyncHandler(async (req, res) => {
    const investments = await Investment.find({ user: req.user._id, isActive: true });

    // Calculate totals
    let totalInvested = 0;
    let totalCurrentValue = 0;
    let totalDividends = 0;

    investments.forEach(inv => {
        totalInvested += inv.purchasePrice * inv.quantity;
        totalCurrentValue += inv.currentPrice * inv.quantity;
        if (inv.dividends) {
            totalDividends += inv.dividends.reduce((sum, d) => sum + d.amount, 0);
        }
    });

    const totalProfitLoss = totalCurrentValue - totalInvested;
    const profitLossPercent = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

    // Group by type
    const byType = investments.reduce((acc, inv) => {
        if (!acc[inv.type]) {
            acc[inv.type] = { value: 0, invested: 0, count: 0 };
        }
        acc[inv.type].value += inv.currentPrice * inv.quantity;
        acc[inv.type].invested += inv.purchasePrice * inv.quantity;
        acc[inv.type].count += 1;
        return acc;
    }, {});

    // Group by category (capitalization)
    const byCategory = investments.reduce((acc, inv) => {
        if (!acc[inv.category]) {
            acc[inv.category] = { value: 0, invested: 0, count: 0 };
        }
        acc[inv.category].value += inv.currentPrice * inv.quantity;
        acc[inv.category].invested += inv.purchasePrice * inv.quantity;
        acc[inv.category].count += 1;
        return acc;
    }, {});

    res.json({
        totalInvested,
        totalCurrentValue,
        totalProfitLoss,
        profitLossPercent: profitLossPercent.toFixed(2),
        totalDividends,
        investmentCount: investments.length,
        byType: Object.entries(byType).map(([type, data]) => ({
            type,
            ...data,
            percentage: ((data.value / totalCurrentValue) * 100).toFixed(2)
        })),
        byCategory: Object.entries(byCategory).map(([category, data]) => ({
            category,
            ...data,
            percentage: ((data.value / totalCurrentValue) * 100).toFixed(2)
        }))
    });
});

// @desc    Get monthly performance
// @route   GET /api/investments/performance
// @access  Private
const getMonthlyPerformance = asyncHandler(async (req, res) => {
    const { months = 12 } = req.query;
    const investments = await Investment.find({ user: req.user._id, isActive: true });

    // Create monthly performance data based on price history
    const monthlyData = {};
    const now = new Date();

    for (let i = 0; i < months; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[monthKey] = { value: 0, invested: 0, profit: 0 };
    }

    investments.forEach(inv => {
        const purchaseDate = new Date(inv.purchaseDate);
        
        Object.keys(monthlyData).forEach(monthKey => {
            const [year, month] = monthKey.split('-').map(Number);
            const monthDate = new Date(year, month - 1, 1);
            
            if (purchaseDate <= monthDate) {
                // Find price for that month from history
                const historyPrice = inv.priceHistory?.find(h => {
                    const hDate = new Date(h.date);
                    return hDate.getFullYear() === year && hDate.getMonth() === month - 1;
                });
                
                const price = historyPrice?.price || inv.currentPrice;
                monthlyData[monthKey].value += price * inv.quantity;
                monthlyData[monthKey].invested += inv.purchasePrice * inv.quantity;
            }
        });
    });

    // Calculate profit for each month
    Object.keys(monthlyData).forEach(key => {
        monthlyData[key].profit = monthlyData[key].value - monthlyData[key].invested;
        monthlyData[key].profitPercent = monthlyData[key].invested > 0 
            ? ((monthlyData[key].profit / monthlyData[key].invested) * 100).toFixed(2)
            : 0;
    });

    res.json(Object.entries(monthlyData)
        .map(([month, data]) => ({ month, ...data }))
        .sort((a, b) => a.month.localeCompare(b.month))
    );
});

module.exports = {
    getInvestments,
    createInvestment,
    updateInvestment,
    deleteInvestment,
    getPortfolioSummary,
    getMonthlyPerformance
};

const asyncHandler = require('express-async-handler');
const Debt = require('../models/debtModel');

// @desc    Get all debts
// @route   GET /api/debts
// @access  Private
const getDebts = asyncHandler(async (req, res) => {
    const debts = await Debt.find({ user: req.user._id, isActive: true });
    res.json(debts);
});

// @desc    Create debt
// @route   POST /api/debts
// @access  Private
const createDebt = asyncHandler(async (req, res) => {
    const { 
        name, type, principalAmount, currentBalance, interestRate, 
        minimumPayment, dueDate, startDate, endDate, lender, creditLimit 
    } = req.body;

    if (!name || !type || !principalAmount || !currentBalance || !interestRate || !minimumPayment || !dueDate || !startDate) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const debt = await Debt.create({
        user: req.user._id,
        name,
        type,
        principalAmount,
        currentBalance,
        interestRate,
        minimumPayment,
        dueDate,
        startDate,
        endDate,
        lender,
        creditLimit,
        payments: []
    });

    res.status(201).json(debt);
});

// @desc    Update debt
// @route   PUT /api/debts/:id
// @access  Private
const updateDebt = asyncHandler(async (req, res) => {
    const debt = await Debt.findById(req.params.id);

    if (!debt) {
        res.status(404);
        throw new Error('Debt not found');
    }

    if (debt.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    Object.assign(debt, req.body);
    const updatedDebt = await debt.save();
    res.json(updatedDebt);
});

// @desc    Make a payment
// @route   POST /api/debts/:id/payment
// @access  Private
const makePayment = asyncHandler(async (req, res) => {
    const { amount, date } = req.body;
    const debt = await Debt.findById(req.params.id);

    if (!debt) {
        res.status(404);
        throw new Error('Debt not found');
    }

    if (debt.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    // Calculate interest and principal portions
    const monthlyInterest = (debt.interestRate / 100 / 12) * debt.currentBalance;
    const principalPaid = Math.max(amount - monthlyInterest, 0);
    const interestPaid = Math.min(amount, monthlyInterest);

    debt.payments.push({
        date: date || new Date(),
        amount,
        principalPaid,
        interestPaid
    });

    debt.currentBalance = Math.max(debt.currentBalance - principalPaid, 0);

    if (debt.currentBalance === 0) {
        debt.isActive = false;
    }

    const updatedDebt = await debt.save();
    res.json(updatedDebt);
});

// @desc    Delete debt
// @route   DELETE /api/debts/:id
// @access  Private
const deleteDebt = asyncHandler(async (req, res) => {
    const debt = await Debt.findById(req.params.id);

    if (!debt) {
        res.status(404);
        throw new Error('Debt not found');
    }

    if (debt.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    await debt.deleteOne();
    res.json({ id: req.params.id });
});

// @desc    Get debt summary
// @route   GET /api/debts/summary
// @access  Private
const getDebtSummary = asyncHandler(async (req, res) => {
    const debts = await Debt.find({ user: req.user._id, isActive: true });

    let totalDebt = 0;
    let totalMinPayment = 0;
    let totalPrincipal = 0;
    let totalPaid = 0;
    let totalCreditLimit = 0;
    let totalCreditUsed = 0;

    debts.forEach(debt => {
        totalDebt += debt.currentBalance;
        totalMinPayment += debt.minimumPayment;
        totalPrincipal += debt.principalAmount;
        totalPaid += debt.principalAmount - debt.currentBalance;
        
        if (debt.type === 'Credit Card' && debt.creditLimit) {
            totalCreditLimit += debt.creditLimit;
            totalCreditUsed += debt.currentBalance;
        }
    });

    // Group by type
    const byType = debts.reduce((acc, debt) => {
        if (!acc[debt.type]) {
            acc[debt.type] = { balance: 0, principal: 0, count: 0 };
        }
        acc[debt.type].balance += debt.currentBalance;
        acc[debt.type].principal += debt.principalAmount;
        acc[debt.type].count += 1;
        return acc;
    }, {});

    // Calculate weighted average interest rate
    const weightedInterest = debts.reduce((sum, debt) => {
        return sum + (debt.interestRate * debt.currentBalance);
    }, 0) / (totalDebt || 1);

    res.json({
        totalDebt,
        totalPrincipal,
        totalPaid,
        totalMinPayment,
        debtCount: debts.length,
        averageInterestRate: weightedInterest.toFixed(2),
        creditUtilization: totalCreditLimit > 0 
            ? ((totalCreditUsed / totalCreditLimit) * 100).toFixed(2) 
            : 0,
        totalCreditLimit,
        totalCreditUsed,
        byType: Object.entries(byType).map(([type, data]) => ({
            type,
            ...data,
            percentage: totalDebt > 0 ? ((data.balance / totalDebt) * 100).toFixed(2) : 0
        }))
    });
});

// @desc    Get payment schedule
// @route   GET /api/debts/schedule
// @access  Private
const getPaymentSchedule = asyncHandler(async (req, res) => {
    const debts = await Debt.find({ user: req.user._id, isActive: true });
    const { months = 12 } = req.query;

    const schedule = [];
    const now = new Date();

    for (let i = 0; i < months; i++) {
        const date = new Date(now.getFullYear(), now.getMonth() + i, 1);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        let monthlyPayment = 0;
        let principalPayment = 0;
        let interestPayment = 0;
        let remainingBalance = 0;

        debts.forEach(debt => {
            const monthlyInterest = (debt.interestRate / 100 / 12) * debt.currentBalance;
            monthlyPayment += debt.minimumPayment;
            interestPayment += monthlyInterest;
            principalPayment += Math.max(debt.minimumPayment - monthlyInterest, 0);
            remainingBalance += debt.currentBalance;
        });

        schedule.push({
            month: monthKey,
            monthlyPayment,
            principalPayment,
            interestPayment,
            remainingBalance
        });
    }

    res.json(schedule);
});

module.exports = {
    getDebts,
    createDebt,
    updateDebt,
    makePayment,
    deleteDebt,
    getDebtSummary,
    getPaymentSchedule
};

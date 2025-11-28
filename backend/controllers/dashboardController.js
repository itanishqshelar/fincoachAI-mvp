const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const User = require('../models/userModel');
const Expense = require('../models/expenseModel');
const Income = require('../models/incomeModel');
const Investment = require('../models/investmentModel');
const Debt = require('../models/debtModel');
const Goal = require('../models/goalModel');
const Budget = require('../models/budgetModel');

// @desc    Get complete dashboard data
// @route   GET /api/dashboard
// @access  Private
const getDashboardData = asyncHandler(async (req, res) => {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Get user data
    const user = await User.findById(userId);

    // Get monthly expenses
    const monthlyExpenses = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startOfMonth, $lte: endOfMonth }
            }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get monthly income
    const monthlyIncome = await Income.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startOfMonth, $lte: endOfMonth }
            }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get expense breakdown by category
    const expensesByCategory = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startOfMonth, $lte: endOfMonth }
            }
        },
        { 
            $group: { 
                _id: '$category', 
                total: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { total: -1 } }
    ]);

    // Get investments summary
    const investments = await Investment.find({ user: userId, isActive: true });
    let totalInvested = 0;
    let totalInvestmentValue = 0;
    investments.forEach(inv => {
        totalInvested += inv.purchasePrice * inv.quantity;
        totalInvestmentValue += inv.currentPrice * inv.quantity;
    });

    // Get debts summary
    const debts = await Debt.find({ user: userId, isActive: true });
    const totalDebt = debts.reduce((sum, d) => sum + d.currentBalance, 0);
    const totalMinPayment = debts.reduce((sum, d) => sum + d.minimumPayment, 0);

    // Get goals summary
    const goals = await Goal.find({ user: userId, isActive: true });
    const totalGoalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalGoalCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0);

    // Get budget status
    const budgets = await Budget.find({ user: userId, isActive: true });
    const budgetStatus = budgets.map(budget => {
        const categoryExpenses = expensesByCategory.find(e => e._id === budget.category);
        const spent = categoryExpenses?.total || 0;
        return {
            category: budget.category,
            limit: budget.limit,
            spent,
            remaining: budget.limit - spent,
            percentUsed: Math.round((spent / budget.limit) * 100)
        };
    });

    // Get monthly trends (last 12 months)
    const monthlyTrends = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: new Date(now.getFullYear() - 1, now.getMonth(), 1) }
            }
        },
        {
            $group: {
                _id: { 
                    year: { $year: '$date' },
                    month: { $month: '$date' }
                },
                expenses: { $sum: '$amount' }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const incomeTrends = await Income.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: new Date(now.getFullYear() - 1, now.getMonth(), 1) }
            }
        },
        {
            $group: {
                _id: { 
                    year: { $year: '$date' },
                    month: { $month: '$date' }
                },
                income: { $sum: '$amount' }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Net worth calculation
    const netWorth = user.balance + totalInvestmentValue - totalDebt;

    // Savings rate
    const currentMonthIncome = monthlyIncome[0]?.total || user.monthlyIncome || 0;
    const currentMonthExpenses = monthlyExpenses[0]?.total || 0;
    const savings = currentMonthIncome - currentMonthExpenses;
    const savingsRate = currentMonthIncome > 0 ? (savings / currentMonthIncome) * 100 : 0;

    res.json({
        // Overview
        balance: user.balance,
        netWorth,
        monthlyIncome: currentMonthIncome,
        monthlyExpenses: currentMonthExpenses,
        monthlySavings: savings,
        savingsRate: savingsRate.toFixed(2),
        savingsGoal: user.savingsGoal,
        
        // Expenses
        expensesByCategory,
        totalExpensesThisMonth: currentMonthExpenses,
        
        // Investments
        totalInvested,
        totalInvestmentValue,
        investmentProfitLoss: totalInvestmentValue - totalInvested,
        investmentProfitPercent: totalInvested > 0 
            ? (((totalInvestmentValue - totalInvested) / totalInvested) * 100).toFixed(2) 
            : 0,
        investmentCount: investments.length,

        // Debts
        totalDebt,
        totalMinPayment,
        debtCount: debts.length,

        // Goals
        totalGoalTarget,
        totalGoalCurrent,
        goalProgress: totalGoalTarget > 0 
            ? ((totalGoalCurrent / totalGoalTarget) * 100).toFixed(2) 
            : 0,
        activeGoals: goals.length,

        // Budgets
        budgetStatus,

        // Trends
        monthlyTrends: monthlyTrends.map(t => ({
            month: `${t._id.year}-${String(t._id.month).padStart(2, '0')}`,
            expenses: t.expenses
        })),
        incomeTrends: incomeTrends.map(t => ({
            month: `${t._id.year}-${String(t._id.month).padStart(2, '0')}`,
            income: t.income
        })),

        // Financial Health Score (0-100)
        financialHealthScore: calculateFinancialHealthScore({
            savingsRate,
            debtToIncome: currentMonthIncome > 0 ? (totalMinPayment / currentMonthIncome) * 100 : 0,
            emergencyFund: user.balance,
            monthlyExpenses: currentMonthExpenses,
            goalProgress: totalGoalTarget > 0 ? (totalGoalCurrent / totalGoalTarget) * 100 : 50
        })
    });
});

// Calculate financial health score
function calculateFinancialHealthScore({ savingsRate, debtToIncome, emergencyFund, monthlyExpenses, goalProgress }) {
    let score = 0;

    // Savings rate score (max 25 points)
    if (savingsRate >= 20) score += 25;
    else if (savingsRate >= 10) score += 15;
    else if (savingsRate >= 5) score += 10;
    else if (savingsRate > 0) score += 5;

    // Debt-to-income score (max 25 points)
    if (debtToIncome <= 10) score += 25;
    else if (debtToIncome <= 20) score += 20;
    else if (debtToIncome <= 35) score += 10;
    else if (debtToIncome <= 50) score += 5;

    // Emergency fund score (max 25 points) - 3-6 months expenses
    const monthsCovered = monthlyExpenses > 0 ? emergencyFund / monthlyExpenses : 0;
    if (monthsCovered >= 6) score += 25;
    else if (monthsCovered >= 3) score += 20;
    else if (monthsCovered >= 1) score += 10;
    else if (monthsCovered > 0) score += 5;

    // Goal progress score (max 25 points)
    if (goalProgress >= 75) score += 25;
    else if (goalProgress >= 50) score += 20;
    else if (goalProgress >= 25) score += 15;
    else if (goalProgress > 0) score += 10;

    return Math.min(score, 100);
}

// @desc    Get spending analytics
// @route   GET /api/dashboard/analytics
// @access  Private
const getSpendingAnalytics = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { months = 6 } = req.query;
    
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    // Daily spending for current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const dailySpending = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startOfMonth }
            }
        },
        {
            $group: {
                _id: { $dayOfMonth: '$date' },
                total: { $sum: '$amount' }
            }
        },
        { $sort: { '_id': 1 } }
    ]);

    // Spending by day of week
    const spendingByDayOfWeek = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: { $dayOfWeek: '$date' },
                avgSpending: { $avg: '$amount' },
                totalSpending: { $sum: '$amount' }
            }
        },
        { $sort: { '_id': 1 } }
    ]);

    // Top spending categories
    const topCategories = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: '$category',
                total: { $sum: '$amount' },
                avgTransaction: { $avg: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { total: -1 } },
        { $limit: 10 }
    ]);

    // Month over month comparison
    const monthOverMonth = await Expense.aggregate([
        { 
            $match: { 
                user: userId,
                date: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: { 
                    year: { $year: '$date' },
                    month: { $month: '$date' }
                },
                total: { $sum: '$amount' }
            }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Calculate growth rates
    const monthlyGrowth = monthOverMonth.map((current, index, arr) => {
        if (index === 0) return { ...current, growth: 0 };
        const previous = arr[index - 1].total;
        const growth = previous > 0 ? ((current.total - previous) / previous) * 100 : 0;
        return { ...current, growth: growth.toFixed(2) };
    });

    res.json({
        dailySpending,
        spendingByDayOfWeek,
        topCategories,
        monthOverMonth: monthlyGrowth
    });
});

module.exports = {
    getDashboardData,
    getSpendingAnalytics
};

const asyncHandler = require('express-async-handler');
const Goal = require('../models/goalModel');

// @desc    Get all goals
// @route   GET /api/goals
// @access  Private
const getGoals = asyncHandler(async (req, res) => {
    const goals = await Goal.find({ user: req.user._id, isActive: true });
    res.json(goals);
});

// @desc    Create goal
// @route   POST /api/goals
// @access  Private
const createGoal = asyncHandler(async (req, res) => {
    const { 
        name, targetAmount, currentAmount, category, priority, 
        targetDate, monthlyContribution, color 
    } = req.body;

    if (!name || !targetAmount || !category || !targetDate) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const goal = await Goal.create({
        user: req.user._id,
        name,
        targetAmount,
        currentAmount: currentAmount || 0,
        category,
        priority: priority || 'Medium',
        targetDate,
        monthlyContribution: monthlyContribution || 0,
        color: color || '#3B82F6',
        contributions: currentAmount ? [{ date: new Date(), amount: currentAmount, note: 'Initial contribution' }] : []
    });

    res.status(201).json(goal);
});

// @desc    Update goal
// @route   PUT /api/goals/:id
// @access  Private
const updateGoal = asyncHandler(async (req, res) => {
    const goal = await Goal.findById(req.params.id);

    if (!goal) {
        res.status(404);
        throw new Error('Goal not found');
    }

    if (goal.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    Object.assign(goal, req.body);

    // Check if goal is completed
    if (goal.currentAmount >= goal.targetAmount) {
        goal.isCompleted = true;
    }

    const updatedGoal = await goal.save();
    res.json(updatedGoal);
});

// @desc    Add contribution to goal
// @route   POST /api/goals/:id/contribute
// @access  Private
const addContribution = asyncHandler(async (req, res) => {
    const { amount, note, date } = req.body;
    const goal = await Goal.findById(req.params.id);

    if (!goal) {
        res.status(404);
        throw new Error('Goal not found');
    }

    if (goal.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    goal.contributions.push({
        date: date || new Date(),
        amount,
        note
    });

    goal.currentAmount += amount;

    if (goal.currentAmount >= goal.targetAmount) {
        goal.isCompleted = true;
    }

    const updatedGoal = await goal.save();
    res.json(updatedGoal);
});

// @desc    Delete goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = asyncHandler(async (req, res) => {
    const goal = await Goal.findById(req.params.id);

    if (!goal) {
        res.status(404);
        throw new Error('Goal not found');
    }

    if (goal.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    await goal.deleteOne();
    res.json({ id: req.params.id });
});

// @desc    Get goals summary
// @route   GET /api/goals/summary
// @access  Private
const getGoalsSummary = asyncHandler(async (req, res) => {
    const goals = await Goal.find({ user: req.user._id, isActive: true });

    let totalTarget = 0;
    let totalCurrent = 0;
    let totalMonthlyContribution = 0;
    let completedGoals = 0;

    goals.forEach(goal => {
        totalTarget += goal.targetAmount;
        totalCurrent += goal.currentAmount;
        totalMonthlyContribution += goal.monthlyContribution;
        if (goal.isCompleted) completedGoals++;
    });

    const overallProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;

    // Group by category
    const byCategory = goals.reduce((acc, goal) => {
        if (!acc[goal.category]) {
            acc[goal.category] = { target: 0, current: 0, count: 0 };
        }
        acc[goal.category].target += goal.targetAmount;
        acc[goal.category].current += goal.currentAmount;
        acc[goal.category].count += 1;
        return acc;
    }, {});

    // Distribution data for pie chart
    const distribution = goals.map(goal => ({
        name: goal.name,
        value: goal.targetAmount,
        current: goal.currentAmount,
        progress: ((goal.currentAmount / goal.targetAmount) * 100).toFixed(2),
        color: goal.color
    }));

    res.json({
        totalTarget,
        totalCurrent,
        totalRemaining: totalTarget - totalCurrent,
        overallProgress: overallProgress.toFixed(2),
        totalMonthlyContribution,
        activeGoals: goals.length - completedGoals,
        completedGoals,
        byCategory: Object.entries(byCategory).map(([category, data]) => ({
            category,
            ...data,
            progress: ((data.current / data.target) * 100).toFixed(2)
        })),
        distribution
    });
});

// @desc    Get monthly plan
// @route   GET /api/goals/monthly-plan
// @access  Private
const getMonthlyPlan = asyncHandler(async (req, res) => {
    const goals = await Goal.find({ user: req.user._id, isActive: true });
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    
    const now = new Date();
    const currentYear = now.getFullYear();
    
    // Create monthly plan showing contributions per goal
    const monthlyPlan = months.map((month, index) => {
        const monthDate = new Date(currentYear, index, 1);
        const entry = { month };
        
        let totalPlan = 0;
        let actualContributed = 0;

        goals.forEach((goal, goalIndex) => {
            // Find actual contributions for this month
            const monthContributions = goal.contributions?.filter(c => {
                const cDate = new Date(c.date);
                return cDate.getMonth() === index && cDate.getFullYear() === currentYear;
            }).reduce((sum, c) => sum + c.amount, 0) || 0;

            entry[`goal${goalIndex + 1}`] = monthContributions;
            actualContributed += monthContributions;
            totalPlan += goal.monthlyContribution;
        });

        entry.factPlan = totalPlan > 0 ? Math.round((actualContributed / totalPlan) * 100) : 0;
        return entry;
    });

    res.json({
        monthlyPlan,
        goals: goals.map((g, i) => ({ 
            id: g._id, 
            name: g.name, 
            key: `goal${i + 1}`,
            color: g.color,
            monthlyTarget: g.monthlyContribution
        }))
    });
});

// @desc    Get goal management data (radar chart)
// @route   GET /api/goals/management
// @access  Private
const getGoalManagement = asyncHandler(async (req, res) => {
    const goals = await Goal.find({ user: req.user._id, isActive: true });

    const managementData = goals.map(goal => ({
        goal: goal.name,
        start: 100, // Target baseline
        finish: Math.min(((goal.currentAmount / goal.targetAmount) * 100), 100),
        color: goal.color
    }));

    res.json(managementData);
});

module.exports = {
    getGoals,
    createGoal,
    updateGoal,
    addContribution,
    deleteGoal,
    getGoalsSummary,
    getMonthlyPlan,
    getGoalManagement
};

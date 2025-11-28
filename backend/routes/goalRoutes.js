const express = require('express');
const router = express.Router();
const { 
    getGoals, 
    createGoal, 
    updateGoal, 
    addContribution,
    deleteGoal,
    getGoalsSummary,
    getMonthlyPlan,
    getGoalManagement
} = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getGoals).post(protect, createGoal);
router.route('/summary').get(protect, getGoalsSummary);
router.route('/monthly-plan').get(protect, getMonthlyPlan);
router.route('/management').get(protect, getGoalManagement);
router.route('/:id').put(protect, updateGoal).delete(protect, deleteGoal);
router.route('/:id/contribute').post(protect, addContribution);

module.exports = router;

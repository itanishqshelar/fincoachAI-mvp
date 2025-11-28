const express = require('express');
const router = express.Router();
const { getExpenses, createExpense, deleteExpense, getAverageMonthlyExpenditure, getExpenseStats, getCostRanking } = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getExpenses).post(protect, createExpense);
router.route('/average-monthly').get(protect, getAverageMonthlyExpenditure);
router.route('/stats').get(protect, getExpenseStats);
router.route('/ranking').get(protect, getCostRanking);
router.route('/:id').delete(protect, deleteExpense);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getExpenses, createExpense, deleteExpense, getAverageMonthlyExpenditure } = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getExpenses).post(protect, createExpense);
router.route('/average-monthly').get(protect, getAverageMonthlyExpenditure);
router.route('/:id').delete(protect, deleteExpense);

module.exports = router;

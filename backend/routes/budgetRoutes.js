const express = require('express');
const router = express.Router();
const { 
    getBudgets, 
    createBudget, 
    updateBudget, 
    deleteBudget, 
    getBudgetStatus 
} = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getBudgets)
    .post(protect, createBudget);

router.route('/status')
    .get(protect, getBudgetStatus);

router.route('/:id')
    .put(protect, updateBudget)
    .delete(protect, deleteBudget);

module.exports = router;

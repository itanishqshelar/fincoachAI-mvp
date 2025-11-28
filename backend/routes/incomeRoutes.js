const express = require('express');
const router = express.Router();
const { 
    getIncome, 
    createIncome, 
    deleteIncome, 
    getIncomeStats,
    getIncomeTrends 
} = require('../controllers/incomeController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getIncome).post(protect, createIncome);
router.route('/stats').get(protect, getIncomeStats);
router.route('/trends').get(protect, getIncomeTrends);
router.route('/:id').delete(protect, deleteIncome);

module.exports = router;

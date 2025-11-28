const express = require('express');
const router = express.Router();
const { getFinancialAdvice, chatWithCoach, searchLoanSchemes } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/advice', protect, getFinancialAdvice);
router.post('/chat', protect, chatWithCoach);
router.post('/loan-schemes', protect, searchLoanSchemes);

module.exports = router;

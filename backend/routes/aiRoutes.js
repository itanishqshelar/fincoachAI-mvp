const express = require('express');
const router = express.Router();
const { getFinancialAdvice, chatWithCoach } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/advice', protect, getFinancialAdvice);
router.post('/chat', protect, chatWithCoach);

module.exports = router;

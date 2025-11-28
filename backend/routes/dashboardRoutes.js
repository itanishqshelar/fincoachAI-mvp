const express = require('express');
const router = express.Router();
const { getDashboardData, getSpendingAnalytics } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getDashboardData);
router.route('/analytics').get(protect, getSpendingAnalytics);

module.exports = router;

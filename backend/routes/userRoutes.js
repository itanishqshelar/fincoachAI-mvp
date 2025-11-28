const express = require('express');
const router = express.Router();
const { authUser, registerUser, getUserProfile, getFinancialSettings, updateFinancialSettings, addIncome, updateUserProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', registerUser);
router.post('/login', authUser);
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);
router.route('/financial').put(protect, updateFinancialSettings);
router.route('/financial-settings').get(protect, getFinancialSettings).put(protect, updateFinancialSettings);
router.route('/add-income').post(protect, addIncome);

module.exports = router;

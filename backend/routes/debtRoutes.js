const express = require('express');
const router = express.Router();
const { 
    getDebts, 
    createDebt, 
    updateDebt, 
    makePayment,
    deleteDebt,
    getDebtSummary,
    getPaymentSchedule
} = require('../controllers/debtController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getDebts).post(protect, createDebt);
router.route('/summary').get(protect, getDebtSummary);
router.route('/schedule').get(protect, getPaymentSchedule);
router.route('/:id').put(protect, updateDebt).delete(protect, deleteDebt);
router.route('/:id/payment').post(protect, makePayment);

module.exports = router;

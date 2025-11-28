const express = require('express');
const router = express.Router();
const { 
    getAutopays, 
    createAutopay, 
    updateAutopay, 
    deleteAutopay, 
    processAutopays 
} = require('../controllers/autopayController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getAutopays)
    .post(protect, createAutopay);

router.route('/process')
    .post(protect, processAutopays);

router.route('/:id')
    .put(protect, updateAutopay)
    .delete(protect, deleteAutopay);

module.exports = router;

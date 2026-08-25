const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, getPaymentHistory } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/create-order', protect, authorize('CLIENT'), createOrder);
router.post('/verify', protect, authorize('CLIENT'), verifyPayment);
router.get('/', protect, getPaymentHistory);

module.exports = router;

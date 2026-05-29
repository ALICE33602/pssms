const express = require('express');
const router = express.Router();
const { createPayment, getAllPayments, getPaymentById } = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/auth');

// POST /api/payments
router.post('/', requireAuth, createPayment);

// GET /api/payments
router.get('/', requireAuth, getAllPayments);

// GET /api/payments/:id
router.get('/:id', requireAuth, getPaymentById);

module.exports = router;

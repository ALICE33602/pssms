const Payment = require('../models/Payment');
const ParkingRecord = require('../models/ParkingRecord');
const { RATE_PER_HOUR } = require('../config/constants');

// POST /api/payments - Record a payment for a completed parking session
const createPayment = async (req, res) => {
    try {
        const { parkingRecord, paymentDate } = req.body;

        if (!parkingRecord) {
            return res.status(400).json({ message: 'Parking record ID is required' });
        }

        const record = await ParkingRecord.findById(parkingRecord)
            .populate('car')
            .populate('parkingSlot');
        if (!record) {
            return res.status(404).json({ message: 'Parking record not found' });
        }

        // Car must have exited before payment
        if (!record.exitTime) {
            return res.status(400).json({ message: 'Car has not exited yet. Please set exit time first.' });
        }

        // Prevent duplicate payment for the same record
        const existingPayment = await Payment.findOne({ parkingRecord });
        if (existingPayment) {
            return res.status(409).json({ message: 'Payment already exists for this parking record' });
        }

        const duration = record.duration || 1;
        const amountPaid = duration * RATE_PER_HOUR;

        const payment = new Payment({
            parkingRecord,
            amountPaid,
            paymentDate: paymentDate ? new Date(paymentDate) : new Date()
        });
        await payment.save();

        const populated = await Payment.findById(payment._id)
            .populate({
                path: 'parkingRecord',
                populate: [{ path: 'car' }, { path: 'parkingSlot' }]
            });

        res.status(201).json({ message: 'Payment recorded successfully', payment: populated });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/payments - Get all payments
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate({
                path: 'parkingRecord',
                populate: [{ path: 'car' }, { path: 'parkingSlot' }]
            })
            .sort({ paymentDate: -1 });
        res.json(payments);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/payments/:id - Get a single payment / bill
const getPaymentById = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate({
                path: 'parkingRecord',
                populate: [{ path: 'car' }, { path: 'parkingSlot' }]
            });
        if (!payment) return res.status(404).json({ message: 'Payment not found' });
        res.json(payment);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

module.exports = { createPayment, getAllPayments, getPaymentById };

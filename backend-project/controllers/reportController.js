const Payment = require('../models/Payment');

// Helper: build start/end of a given date string (or today)
const getDayRange = (dateParam) => {
    const base = dateParam ? new Date(dateParam) : new Date();
    const start = new Date(base);
    start.setHours(0, 0, 0, 0);
    const end = new Date(base);
    end.setHours(23, 59, 59, 999);
    return { start, end };
};

// Helper: populate payments with nested car & slot
const populatePayments = (query) =>
    query.populate({
        path: 'parkingRecord',
        populate: [{ path: 'car' }, { path: 'parkingSlot' }]
    });

// GET /api/reports/daily?date=YYYY-MM-DD
const getDailyReport = async (req, res) => {
    try {
        const { start, end } = getDayRange(req.query.date);

        const payments = await populatePayments(
            Payment.find({ paymentDate: { $gte: start, $lte: end } }).sort({ paymentDate: -1 })
        );

        const totalAmount = payments.reduce((sum, p) => sum + p.amountPaid, 0);

        res.json({
            reportType: 'daily',
            date: req.query.date || new Date().toISOString().split('T')[0],
            totalRecords: payments.length,
            totalAmount,
            payments
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/reports/monthly?year=YYYY&month=MM  (month is 1-based)
const getMonthlyReport = async (req, res) => {
    try {
        const year = parseInt(req.query.year) || new Date().getFullYear();
        const month = parseInt(req.query.month) || (new Date().getMonth() + 1);

        if (month < 1 || month > 12) {
            return res.status(400).json({ message: 'Month must be between 1 and 12' });
        }

        const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
        const end = new Date(year, month, 0, 23, 59, 59, 999); // last day of month

        const payments = await populatePayments(
            Payment.find({ paymentDate: { $gte: start, $lte: end } }).sort({ paymentDate: -1 })
        );

        const totalAmount = payments.reduce((sum, p) => sum + p.amountPaid, 0);

        res.json({
            reportType: 'monthly',
            year,
            month,
            totalRecords: payments.length,
            totalAmount,
            payments
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/reports/summary - Overall totals (all-time)
const getSummaryReport = async (req, res) => {
    try {
        const payments = await populatePayments(
            Payment.find().sort({ paymentDate: -1 })
        );

        const totalAmount = payments.reduce((sum, p) => sum + p.amountPaid, 0);

        res.json({
            reportType: 'summary',
            totalRecords: payments.length,
            totalAmount,
            payments
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

module.exports = { getDailyReport, getMonthlyReport, getSummaryReport };

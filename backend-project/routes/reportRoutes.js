const express = require('express');
const router = express.Router();
const { getDailyReport, getMonthlyReport, getSummaryReport } = require('../controllers/reportController');
const { requireAuth } = require('../middleware/auth');

// GET /api/reports/daily?date=YYYY-MM-DD
router.get('/daily', requireAuth, getDailyReport);

// GET /api/reports/monthly?year=YYYY&month=MM
router.get('/monthly', requireAuth, getMonthlyReport);

// GET /api/reports/summary
router.get('/summary', requireAuth, getSummaryReport);

module.exports = router;

const express = require('express');
const router = express.Router();
const { addSlot, getAllSlots, getAvailableSlots, getSlotById } = require('../controllers/parkingSlotController');
const { requireAuth } = require('../middleware/auth');

// POST /api/parking-slots
router.post('/', requireAuth, addSlot);

// GET /api/parking-slots
router.get('/', requireAuth, getAllSlots);

// GET /api/parking-slots/available  — must be before /:id
router.get('/available', requireAuth, getAvailableSlots);

// GET /api/parking-slots/:id
router.get('/:id', requireAuth, getSlotById);

module.exports = router;

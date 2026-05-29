const ParkingSlot = require('../models/ParkingSlot');
const { SLOT_STATUS } = require('../config/constants');

// POST /api/parking-slots - Add a new parking slot
const addSlot = async (req, res) => {
    try {
        const { slotNumber, slotStatus } = req.body;

        if (!slotNumber || slotNumber.trim() === '') {
            return res.status(400).json({ message: 'Slot number is required' });
        }
        if (slotNumber.trim().length < 1 || slotNumber.trim().length > 10) {
            return res.status(400).json({ message: 'Slot number must be between 1 and 10 characters' });
        }
        if (slotStatus && !Object.values(SLOT_STATUS).includes(slotStatus)) {
            return res.status(400).json({ message: 'Slot status must be available or occupied' });
        }

        const existing = await ParkingSlot.findOne({ slotNumber: slotNumber.trim().toUpperCase() });
        if (existing) {
            return res.status(409).json({ message: 'Slot number already exists' });
        }

        const slot = new ParkingSlot({
            slotNumber: slotNumber.trim().toUpperCase(),
            slotStatus: slotStatus || SLOT_STATUS.AVAILABLE
        });
        await slot.save();

        res.status(201).json({ message: 'Parking slot added successfully', slot });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/parking-slots - Get all slots
const getAllSlots = async (req, res) => {
    try {
        const slots = await ParkingSlot.find().sort({ slotNumber: 1 });
        res.json(slots);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/parking-slots/available - Get only available slots
const getAvailableSlots = async (req, res) => {
    try {
        const slots = await ParkingSlot.find({ slotStatus: SLOT_STATUS.AVAILABLE }).sort({ slotNumber: 1 });
        res.json(slots);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/parking-slots/:id - Get a single slot by ID
const getSlotById = async (req, res) => {
    try {
        const slot = await ParkingSlot.findById(req.params.id);
        if (!slot) return res.status(404).json({ message: 'Slot not found' });
        res.json(slot);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

module.exports = { addSlot, getAllSlots, getAvailableSlots, getSlotById };

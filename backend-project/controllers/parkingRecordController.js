const ParkingRecord = require('../models/ParkingRecord');
const ParkingSlot = require('../models/ParkingSlot');
const Car = require('../models/Car');
const { RATE_PER_HOUR, SLOT_STATUS } = require('../config/constants');

// POST /api/parking-records - Car entry: create a new parking record
const createRecord = async (req, res) => {
    try {
        const { car, parkingSlot, entryTime } = req.body;

        if (!car || !parkingSlot) {
            return res.status(400).json({ message: 'Car and parking slot are required' });
        }

        // Validate car exists
        const carExists = await Car.findById(car);
        if (!carExists) {
            return res.status(404).json({ message: 'Car not found' });
        }

        // Validate slot exists and is available
        const slot = await ParkingSlot.findById(parkingSlot);
        if (!slot) {
            return res.status(404).json({ message: 'Parking slot not found' });
        }
        if (slot.slotStatus === SLOT_STATUS.OCCUPIED) {
            return res.status(400).json({ message: 'This parking slot is already occupied' });
        }

        // Prevent double-parking the same car
        const activeRecord = await ParkingRecord.findOne({ car, exitTime: null });
        if (activeRecord) {
            return res.status(400).json({ message: 'This car already has an active parking session' });
        }

        // Mark slot as occupied
        await ParkingSlot.findByIdAndUpdate(parkingSlot, { slotStatus: SLOT_STATUS.OCCUPIED });

        const record = new ParkingRecord({
            car,
            parkingSlot,
            entryTime: entryTime ? new Date(entryTime) : new Date()
        });
        await record.save();

        const populated = await ParkingRecord.findById(record._id)
            .populate('car')
            .populate('parkingSlot');

        res.status(201).json({ message: 'Parking record created successfully', record: populated });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/parking-records - Get all parking records
const getAllRecords = async (req, res) => {
    try {
        const records = await ParkingRecord.find()
            .populate('car')
            .populate('parkingSlot')
            .sort({ createdAt: -1 });
        res.json(records);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/parking-records/:id - Get a single record
const getRecordById = async (req, res) => {
    try {
        const record = await ParkingRecord.findById(req.params.id)
            .populate('car')
            .populate('parkingSlot');
        if (!record) return res.status(404).json({ message: 'Record not found' });
        res.json(record);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// PUT /api/parking-records/:id - Car exit: set exitTime, calculate duration & bill
const updateRecord = async (req, res) => {
    try {
        const { exitTime } = req.body;

        const record = await ParkingRecord.findById(req.params.id)
            .populate('car')
            .populate('parkingSlot');
        if (!record) return res.status(404).json({ message: 'Record not found' });

        if (record.exitTime) {
            return res.status(400).json({ message: 'This parking record already has an exit time' });
        }

        const exit = exitTime ? new Date(exitTime) : new Date();
        const entry = new Date(record.entryTime);

        if (exit <= entry) {
            return res.status(400).json({ message: 'Exit time must be after entry time' });
        }

        // Duration in hours — minimum 1 hour, rounded up
        const diffMs = exit - entry;
        const diffHours = diffMs / (1000 * 60 * 60);
        const duration = Math.max(1, Math.ceil(diffHours));

        record.exitTime = exit;
        record.duration = duration;
        await record.save();

        // Free up the parking slot
        await ParkingSlot.findByIdAndUpdate(record.parkingSlot._id, { slotStatus: SLOT_STATUS.AVAILABLE });

        const updated = await ParkingRecord.findById(req.params.id)
            .populate('car')
            .populate('parkingSlot');

        res.json({
            message: 'Record updated successfully',
            record: updated,
            bill: {
                plateNumber: updated.car.plateNumber,
                driverName: updated.car.driverName,
                entryTime: updated.entryTime,
                exitTime: updated.exitTime,
                duration: updated.duration,
                amountDue: updated.duration * RATE_PER_HOUR
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// PATCH /api/parking-records/:id  (edit car, slot, entryTime — active records only)
const editRecord = async (req, res) => {
    try {
        const { car, parkingSlot, entryTime } = req.body;

        const record = await ParkingRecord.findById(req.params.id);
        if (!record) return res.status(404).json({ message: 'Record not found' });

        if (record.exitTime) {
            return res.status(400).json({ message: 'Cannot edit a record that already has an exit time' });
        }

        // If slot is changing, free old slot and occupy new one
        if (parkingSlot && parkingSlot !== String(record.parkingSlot)) {
            const newSlot = await ParkingSlot.findById(parkingSlot);
            if (!newSlot) return res.status(404).json({ message: 'New parking slot not found' });
            if (newSlot.slotStatus === SLOT_STATUS.OCCUPIED) {
                return res.status(400).json({ message: 'The selected parking slot is already occupied' });
            }
            // Free old slot
            await ParkingSlot.findByIdAndUpdate(record.parkingSlot, { slotStatus: SLOT_STATUS.AVAILABLE });
            // Occupy new slot
            await ParkingSlot.findByIdAndUpdate(parkingSlot, { slotStatus: SLOT_STATUS.OCCUPIED });
            record.parkingSlot = parkingSlot;
        }

        if (car) record.car = car;
        if (entryTime) record.entryTime = new Date(entryTime);

        await record.save();

        const updated = await ParkingRecord.findById(record._id)
            .populate('car')
            .populate('parkingSlot');

        res.json({ message: 'Record updated successfully', record: updated });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};


const deleteRecord = async (req, res) => {
    try {
        const record = await ParkingRecord.findById(req.params.id);
        if (!record) return res.status(404).json({ message: 'Record not found' });

        // Free the slot if car hasn't exited yet
        if (!record.exitTime) {
            await ParkingSlot.findByIdAndUpdate(record.parkingSlot, { slotStatus: SLOT_STATUS.AVAILABLE });
        }

        await ParkingRecord.findByIdAndDelete(req.params.id);
        res.json({ message: 'Record deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

module.exports = { createRecord, getAllRecords, getRecordById, updateRecord, editRecord, deleteRecord };

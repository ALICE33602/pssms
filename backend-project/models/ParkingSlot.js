const mongoose = require('mongoose');

const parkingSlotSchema = new mongoose.Schema({
    slotNumber: {
        type: String,
        required: [true, 'Slot number is required'],
        unique: true,
        trim: true,
        uppercase: true,
        match: [/^[A-Za-z0-9\-]+$/, 'Slot number contains invalid characters']
    },
    slotStatus: {
        type: String,
        enum: {
            values: ['available', 'occupied'],
            message: 'Status must be either available or occupied'
        },
        default: 'available'
    }
}, { timestamps: true });

module.exports = mongoose.model('ParkingSlot', parkingSlotSchema);

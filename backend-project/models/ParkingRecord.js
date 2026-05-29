const mongoose = require('mongoose');

const parkingRecordSchema = new mongoose.Schema({
    car: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Car',
        required: [true, 'Car reference is required']
    },
    parkingSlot: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ParkingSlot',
        required: [true, 'Parking slot reference is required']
    },
    entryTime: {
        type: Date,
        required: [true, 'Entry time is required'],
        default: Date.now
    },
    exitTime: {
        type: Date,
        default: null
    },
    duration: {
        type: Number, // in hours
        default: 0,
        min: [0, 'Duration cannot be negative']
    }
}, { timestamps: true });

module.exports = mongoose.model('ParkingRecord', parkingRecordSchema);

const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    parkingRecord: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ParkingRecord',
        required: [true, 'Parking record reference is required'],
        unique: true  // one payment per parking record
    },
    amountPaid: {
        type: Number,
        required: [true, 'Amount paid is required'],
        min: [0, 'Amount cannot be negative']
    },
    paymentDate: {
        type: Date,
        required: [true, 'Payment date is required'],
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);

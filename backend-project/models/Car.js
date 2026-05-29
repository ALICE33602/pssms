const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
    plateNumber: {
        type: String,
        required: [true, 'Plate number is required'],
        unique: true,
        trim: true,
        uppercase: true,
        // Rwandan plate format: RAB 123 A  (3 letters · space · 3 digits · space · 1 letter)
        match: [/^[A-Z]{3}\s\d{3}\s[A-Z]$/, 'Plate must follow Rwandan format: RAB 123 A']
    },
    driverName: {
        type: String,
        required: [true, 'Driver name is required'],
        trim: true,
        minlength: [2, 'Driver name must be at least 2 characters'],
        match: [/^[a-zA-Z\s]+$/, 'Driver name can only contain letters and spaces']
    },
    phoneNumber: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        match: [/^[0-9+\s\-()]{7,15}$/, 'Please enter a valid phone number'],
        
    }
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);

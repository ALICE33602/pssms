const Car = require('../models/Car');

// POST /api/cars - Add a new car
const addCar = async (req, res) => {
    try {
        const { plateNumber, driverName, phoneNumber } = req.body;

        // Presence validation
        if (!plateNumber || !driverName || !phoneNumber) {
            return res.status(400).json({ message: 'All fields are required: plateNumber, driverName, phoneNumber' });
        }

        // Field-level validation
        if (plateNumber.trim().length < 2) {
            return res.status(400).json({ message: 'Plate number must be at least 2 characters' });
        }
        if (driverName.trim().length < 2) {
            return res.status(400).json({ message: 'Driver name must be at least 2 characters' });
        }
        if (!/^[a-zA-Z\s]+$/.test(driverName.trim())) {
            return res.status(400).json({ message: 'Driver name can only contain letters and spaces' });
        }
        if (!/^[0-9+\s\-()]{7,15}$/.test(phoneNumber.trim())) {
            return res.status(400).json({ message: 'Please enter a valid phone number (7-15 digits)' });
        }

        // Duplicate plate check
        const existing = await Car.findOne({ plateNumber: plateNumber.trim().toUpperCase() });
        if (existing) {
            return res.status(409).json({ message: 'A car with this plate number already exists' });
        }

        const car = new Car({
            plateNumber: plateNumber.trim().toUpperCase(),
            driverName: driverName.trim(),
            phoneNumber: phoneNumber.trim()
        });
        await car.save();

        res.status(201).json({ message: 'Car added successfully', car });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/cars - Get all cars
const getAllCars = async (req, res) => {
    try {
        const cars = await Car.find().sort({ createdAt: -1 });
        res.json(cars);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// GET /api/cars/:id - Get a single car by ID
const getCarById = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return res.status(404).json({ message: 'Car not found' });
        res.json(car);
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// PUT /api/cars/:id - Update a car
const updateCar = async (req, res) => {
    try {
        const { plateNumber, driverName, phoneNumber } = req.body;

        if (!plateNumber || !driverName || !phoneNumber) {
            return res.status(400).json({ message: 'All fields are required: plateNumber, driverName, phoneNumber' });
        }

        const plate = plateNumber.trim().toUpperCase();

        // Rwandan plate format: RAB 123 A
        if (!/^[A-Z]{3}\s\d{3}\s[A-Z]$/.test(plate)) {
            return res.status(400).json({ message: 'Plate must follow Rwandan format: RAB 123 A' });
        }
        if (driverName.trim().length < 2) {
            return res.status(400).json({ message: 'Driver name must be at least 2 characters' });
        }
        if (!/^[a-zA-Z\s]+$/.test(driverName.trim())) {
            return res.status(400).json({ message: 'Driver name can only contain letters and spaces' });
        }
        if (!/^[0-9+\s\-()]{7,15}$/.test(phoneNumber.trim())) {
            return res.status(400).json({ message: 'Please enter a valid phone number (7-15 digits)' });
        }

        // Check duplicate plate (excluding current car)
        const existing = await Car.findOne({ plateNumber: plate, _id: { $ne: req.params.id } });
        if (existing) {
            return res.status(409).json({ message: 'A car with this plate number already exists' });
        }

        const car = await Car.findByIdAndUpdate(
            req.params.id,
            { plateNumber: plate, driverName: driverName.trim(), phoneNumber: phoneNumber.trim() },
            { new: true, runValidators: true }
        );
        if (!car) return res.status(404).json({ message: 'Car not found' });

        res.json({ message: 'Car updated successfully', car });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// DELETE /api/cars/:id - Delete a car
const deleteCar = async (req, res) => {
    try {
        const car = await Car.findByIdAndDelete(req.params.id);
        if (!car) return res.status(404).json({ message: 'Car not found' });
        res.json({ message: 'Car deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

module.exports = { addCar, getAllCars, getCarById, updateCar, deleteCar };

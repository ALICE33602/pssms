const express = require('express');
const router = express.Router();
const { addCar, getAllCars, getCarById } = require('../controllers/carController');
const { requireAuth } = require('../middleware/auth');

// POST /api/cars
router.post('/', requireAuth, addCar);

// GET /api/cars
router.get('/', requireAuth, getAllCars);

// GET /api/cars/:id
router.get('/:id', requireAuth, getCarById);

module.exports = router;

const express = require('express');
const router = express.Router();
const { createRecord, getAllRecords, getRecordById, updateRecord, editRecord, deleteRecord } = require('../controllers/parkingRecordController');
const { requireAuth } = require('../middleware/auth');

// POST /api/parking-records
router.post('/', requireAuth, createRecord);

// GET /api/parking-records
router.get('/', requireAuth, getAllRecords);

// GET /api/parking-records/:id
router.get('/:id', requireAuth, getRecordById);

// PATCH /api/parking-records/:id  (edit car, slot, entryTime — active only)
router.patch('/:id', requireAuth, editRecord);

// PUT /api/parking-records/:id  (car exit)
router.put('/:id', requireAuth, updateRecord);

// DELETE /api/parking-records/:id
router.delete('/:id', requireAuth, deleteRecord);

module.exports = router;

const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');

// POST /api/check-conflicts
router.post('/check-conflicts', scheduleController.checkConflicts);

// POST /api/suggest-times
router.post('/suggest-times', scheduleController.suggestTimes);

module.exports = router;

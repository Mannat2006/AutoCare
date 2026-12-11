const express = require('express');
const router = express.Router();
const { getFuelLogs, createFuelLog, deleteFuelLog } = require('../controllers/fuelController');
const authMiddleware = require('../middleware/authMiddleware');

const protect =
  typeof authMiddleware === 'function' ? authMiddleware : authMiddleware.protect;

router.route('/').get(protect, getFuelLogs).post(protect, createFuelLog);
router.route('/:id').delete(protect, deleteFuelLog);

module.exports = router;
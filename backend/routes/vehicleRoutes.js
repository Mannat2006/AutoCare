const express = require('express');
const router = express.Router();

const {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} = require('../controllers/vehicleController');

const authMiddleware = require('../middleware/authMiddleware');
const protect =
  typeof authMiddleware === 'function' ? authMiddleware : authMiddleware.protect;

router.route('/').get(protect, getVehicles).post(protect, createVehicle);
router.route('/:id').put(protect, updateVehicle).delete(protect, deleteVehicle);

module.exports = router;
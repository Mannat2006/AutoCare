const mongoose = require('mongoose');

const fuelLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    liters: {
      type: Number,
      required: true,
      min: 0.1,
    },
    pricePerLiter: {
      type: Number,
      required: true,
      min: 1,
    },
    totalCost: {
      type: Number,
      required: true,
    },
    odometer: {
      type: Number,
      required: true,
      min: 0,
    },
    station: {
      type: String,
      default: 'City Fuel Station',
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FuelLog', fuelLogSchema);
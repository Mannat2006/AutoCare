const FuelLog = require('../models/FuelLog');
const Vehicle = require('../models/Vehicle');

exports.getFuelLogs = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const logs = await FuelLog.find(filter)
      .populate('vehicle', 'make model licensePlate mileage')
      .sort({ odometer: -1, date: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createFuelLog = async (req, res) => {
  try {
    const { vehicle, liters, pricePerLiter, odometer, station, date } = req.body;
    if (!vehicle || !liters || !pricePerLiter || odometer === undefined) {
      return res.status(400).json({ message: 'Vehicle, liters, price per liter, and odometer are required' });
    }
    if (Number(liters) <= 0 || Number(pricePerLiter) <= 0 || Number(odometer) < 0) {
      return res.status(400).json({ message: 'Enter positive fuel and odometer values' });
    }

    const foundVehicle = await Vehicle.findById(vehicle);
    if (!foundVehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const totalCost = Math.round(Number(liters) * Number(pricePerLiter));

    const log = await FuelLog.create({
      user: req.user._id,
      vehicle,
      liters: Number(liters),
      pricePerLiter: Number(pricePerLiter),
      totalCost,
      odometer: Number(odometer),
      station: station ? station.trim() : 'City Fuel Station',
      date: date || Date.now(),
    });

    if (Number(odometer) > Number(foundVehicle.mileage || 0)) {
      foundVehicle.mileage = Number(odometer);
      await foundVehicle.save();
    }

    const populated = await FuelLog.findById(log._id).populate(
      'vehicle',
      'make model licensePlate mileage'
    );

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteFuelLog = async (req, res) => {
  try {
    const log = await FuelLog.findById(req.params.id);
    if (!log) return res.status(404).json({ message: 'Fuel log not found' });

    await log.deleteOne();
    res.json({ message: 'Fuel log deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
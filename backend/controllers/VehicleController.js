const Vehicle = require('../models/Vehicle');
const Service = require('../models/Service');

exports.getVehicles = async (req, res) => {
  try {
    const hasUserField = Boolean(Vehicle.schema.path('user'));
    const filter =
      req.user.role === 'admin' || !hasUserField ? {} : { user: req.user._id };

    const query = Vehicle.find(filter).sort({ createdAt: -1 });
    if (hasUserField) {
      query.populate('user', 'name email');
    }

    const vehicles = await query;
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createVehicle = async (req, res) => {
  try {
    const { make, model, year, licensePlate, mileage } = req.body;
    if (!make || !model || !year || !licensePlate) {
      return res.status(400).json({ message: 'Make, model, year, and license plate are required' });
    }
    if (Number(mileage) < 0) {
      return res.status(400).json({ message: 'Mileage cannot be negative' });
    }

    const payload = {
      make: make.trim(),
      model: model.trim(),
      year: Number(year),
      licensePlate: licensePlate.toUpperCase().trim(),
      mileage: Number(mileage || 0),
    };

    if (Vehicle.schema.path('user')) {
      payload.user = req.user._id;
    }

    const vehicle = await Vehicle.create(payload);
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const { make, model, year, licensePlate, mileage } = req.body;
    if (mileage !== undefined && Number(mileage) < 0) {
      return res.status(400).json({ message: 'Mileage cannot be negative' });
    }

    vehicle.make = make ? make.trim() : vehicle.make;
    vehicle.model = model ? model.trim() : vehicle.model;
    vehicle.year = year !== undefined ? Number(year) : vehicle.year;
    vehicle.licensePlate = licensePlate ? licensePlate.toUpperCase().trim() : vehicle.licensePlate;
    vehicle.mileage = mileage !== undefined ? Number(mileage) : vehicle.mileage;

    const updated = await vehicle.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    await Service.deleteMany({ vehicle: vehicle._id });
    await vehicle.deleteOne();
    res.json({ message: 'Vehicle and related service logs deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
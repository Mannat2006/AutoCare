const Vehicle = require('../models/Vehicle');
const Service = require('../models/Service');

const getUserId = (req) => req.user._id || req.user.id;

exports.getVehicles = async (req, res) => {
  try {
    const hasOwnerField = Boolean(Vehicle.schema.path('owner'));
    const hasUserField = Boolean(Vehicle.schema.path('user'));
    const userId = getUserId(req);

    let filter = {};
    if (req.user.role !== 'admin') {
      if (hasOwnerField) {
        filter = { owner: userId };
      } else if (hasUserField) {
        filter = { user: userId };
      }
    }

    const query = Vehicle.find(filter).sort({ createdAt: -1 });
    if (hasOwnerField) {
      query.populate('owner', 'name email');
    } else if (hasUserField) {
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
      return res.status(400).json({
        message: 'Make, model, manufacture year, and license plate are required',
      });
    }

    const userId = getUserId(req);
    const payload = {
      make: make.trim(),
      model: model.trim(),
      year: Number(year),
      licensePlate: licensePlate.toUpperCase().trim(),
      mileage: Number(mileage || 0),
      owner: userId,
    };

    if (Vehicle.schema.path('user')) {
      payload.user = userId;
    }

    const vehicle = await Vehicle.create(payload);
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(400).json({ message: err.message });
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
    vehicle.licensePlate = licensePlate
      ? licensePlate.toUpperCase().trim()
      : vehicle.licensePlate;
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

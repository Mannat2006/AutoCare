const Service = require('../models/Service');
const Vehicle = require('../models/Vehicle');

exports.getServices = async (req, res) => {
  try {
    const hasUserField = Boolean(Service.schema.path('user'));
    const filter =
      req.user.role === 'admin' || !hasUserField ? {} : { user: req.user._id };

    const query = Service.find(filter).populate(
      'vehicle',
      'make model licensePlate year mileage'
    );
    if (hasUserField) {
      query.populate('user', 'name email');
    }

    const services = await query.sort({ date: -1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createService = async (req, res) => {
  try {
    const { vehicle, serviceType, cost, date, status, serviceBay, technician, notes } = req.body;
    if (!vehicle || !serviceType || cost === undefined || Number(cost) < 0) {
      return res.status(400).json({ message: 'Vehicle, service type, and valid cost are required' });
    }

    const foundVehicle = await Vehicle.findById(vehicle);
    if (!foundVehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const payload = {
      vehicle,
      serviceType: serviceType.trim(),
      cost: Number(cost),
      date: date || Date.now(),
      status: status || 'Completed',
      serviceBay: serviceBay || 'Bay 1 - General',
      technician: technician || 'AutoCare Specialist',
      notes: notes ? notes.trim() : '',
    };

    if (Service.schema.path('user')) {
      payload.user = foundVehicle.user || req.user._id;
    }

    const service = await Service.create(payload);
    const populated = await Service.findById(service._id).populate(
      'vehicle',
      'make model licensePlate year mileage'
    );

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service record not found' });

    const { serviceType, cost, date, status, serviceBay, technician, notes } = req.body;
    if (cost !== undefined && Number(cost) < 0) {
      return res.status(400).json({ message: 'Cost cannot be negative' });
    }

    service.serviceType = serviceType ? serviceType.trim() : service.serviceType;
    service.cost = cost !== undefined ? Number(cost) : service.cost;
    service.date = date ?? service.date;
    service.status = status ?? service.status;
    service.serviceBay = serviceBay ?? service.serviceBay;
    service.technician = technician ?? service.technician;
    service.notes = notes !== undefined ? notes.trim() : service.notes;

    await service.save();
    const populated = await Service.findById(service._id).populate(
      'vehicle',
      'make model licensePlate year mileage'
    );

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service record not found' });

    await service.deleteOne();
    res.json({ message: 'Service record deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
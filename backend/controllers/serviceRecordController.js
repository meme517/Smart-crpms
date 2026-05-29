import ServiceRecord from '../models/ServiceRecord.js';
import Car from '../models/Car.js';
import Service from '../models/Service.js';

export const createServiceRecord = async (req, res) => {
  try {
    const { serviceCode, serviceDate, paymentDate, carPlate } = req.body;

    // 1. Validate required fields
    if (!carPlate) {
      return res.status(400).json({ success: false, message: 'carPlate is required' });
    }
    if (!serviceCode) {
      return res.status(400).json({ success: false, message: 'serviceCode is required' });
    }

    // 2. Validate service date is today (timezone-safe)
    if (!serviceDate) {
      return res.status(400).json({ success: false, message: 'serviceDate is required' });
    }
    const input = new Date(serviceDate);
    if (Number.isNaN(input.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid serviceDate' });
    }

    const fmt = (d) => d.toISOString().slice(0, 10); // YYYY-MM-DD UTC
    const todayStr = fmt(new Date());
    const inputStr = fmt(input);

    if (inputStr !== todayStr) {
      return res.status(400).json({ success: false, message: 'Service date must be today' });
    }


    // 3. Enforce amount based on service price
    const service = await Service.findOne({ serviceCode });
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // 4. Create record (payment is done via /payments)
    const record = new ServiceRecord({
      carPlate,
      serviceCode,
      serviceDate,
      // payment is created via /payments in Payments page, so keep status/date consistent here
      amountPaid: service.servicePrice,
      paymentStatus: 'Pending',
      paymentDate: undefined
    });

    
    await record.save();
    res.json({ success: true, data: record });
  } catch (error) {
    console.error('createServiceRecord error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getServiceRecords = async (req, res) => {
  try {
    const records = await ServiceRecord.find({ recordId: { $exists: true, $ne: null } }).sort({ recordId: 1 });
    
    const augmentedRecords = await Promise.all(records.map(async (r) => {
      const car = await Car.findOne({ plateNumber: r.carPlate });
      const service = await Service.findOne({ serviceCode: r.serviceCode });
      return {
        ...r.toObject(),
        mechanic_name: car ? car.mechanicName : 'Unknown',
        service_name: service ? service.serviceName : 'Unknown',
        service_price: service ? service.servicePrice : 0,
        car_plate: r.carPlate,
        service_date: r.serviceDate,
        amount_paid: r.amountPaid,
        payment_date: r.paymentDate,
        payment_status: r.paymentStatus,
        id: r.recordId
      };
    }));

    res.json({ success: true, data: augmentedRecords });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateServiceRecord = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent payment fields from being manipulated through service-records update
    const { paymentDate, paymentStatus, amountPaid, ...rest } = req.body;

    const record = await ServiceRecord.findOneAndUpdate(
      { recordId: id },
      { ...rest },
      { new: true }
    );

    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteServiceRecord = async (req, res) => {
  try {
    const { id } = req.params;
    await ServiceRecord.findOneAndDelete({ recordId: id });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

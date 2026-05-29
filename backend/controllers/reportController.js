import ServiceRecord from '../models/ServiceRecord.js';
import Service from '../models/Service.js';
import Car from '../models/Car.js';

export const getBillReport = async (req, res) => {
  try {
    const { plateNumber } = req.params;
    
    // Check if car exists
    const car = await Car.findOne({ plateNumber: plateNumber });
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found in system' });
    }

    const records = await ServiceRecord.find({ carPlate: plateNumber }).sort({ recordId: 1 });
    
    const bills = await Promise.all(records.map(async (r) => {
      const service = await Service.findOne({ serviceCode: r.serviceCode });
      return {
        record_id: r.recordId,
        plate_number: r.carPlate,
        service_name: service ? service.serviceName : 'Unknown',
        service_date: r.serviceDate,
        service_price: service ? service.servicePrice : 0,
        amount_paid: r.amountPaid,
        payment_status: r.paymentStatus,
        payment_date: r.paymentDate
      };
    }));
    
    res.json({ success: true, data: bills });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDailyReport = async (req, res) => {
  try {
    const { date } = req.query;
    // Default to today if no date provided
    const targetDate = date ? new Date(date) : new Date();
    
    const start = new Date(targetDate);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(targetDate);
    end.setHours(23, 59, 59, 999);

    const records = await ServiceRecord.find({
      serviceDate: { $gte: start, $lte: end }
    }).sort({ recordId: 1 });

    const report = await Promise.all(records.map(async (r) => {
      const service = await Service.findOne({ serviceCode: r.serviceCode });
      return {
        record_id: r.recordId,
        plate_number: r.carPlate,
        service_name: service ? service.serviceName : 'Unknown',
        service_date: r.serviceDate,
        amount_paid: r.amountPaid
      };
    }));

    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

import Service from '../models/Service.js';

export const createService = async (req, res) => {
  try {
    // Auto-increment logic: find the highest serviceCode and add 1
    const lastService = await Service.findOne().sort({ serviceCode: -1 });
    const nextCode = lastService ? lastService.serviceCode + 1 : 1;
    
    const service = new Service({
      ...req.body,
      serviceCode: nextCode
    });
    
    await service.save();
    res.json({ success: true, data: service });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getServices = async (req, res) => {
  try {
    const services = await Service.find();
    res.json({ success: true, data: services });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

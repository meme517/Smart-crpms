import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  serviceCode: { 
    type: Number, 
    required: true, 
    unique: true 
  },
  serviceName: { 
    type: String, 
    required: true,
    match: [/^[a-zA-Z\s]+$/, 'Service name must contain letters only']
  },
  servicePrice: { 
    type: Number, 
    required: true,
    min: [0, 'Service fee cannot be negative']
  },
  serviceDescription: { type: String }
}, { timestamps: true });

export default mongoose.model('Service', serviceSchema);

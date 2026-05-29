import mongoose from 'mongoose';

const carSchema = new mongoose.Schema({
  plateNumber: { 
    type: String, 
    required: true, 
    unique: true,
    match: [/^(RAB|RAA|RAC|RAD|RAE|RAF|RAG|RAH|RAJ|RAI|GR|IT)\s?(?!000)\d{3}\s?[A-Z]$/, 'Invalid plate number format']
  },
  type: { 
    type: String, 
    required: true,
    match: [/^[a-zA-Z\s]+$/, 'Unit type must contain letters only']
  },
  model: { 
    type: String, 
    required: true,
    match: [/^[a-zA-Z0-9\s]+$/, 'Model variant must contain letters and numbers only']
  },
  manufacturingYear: { type: Number, required: true },
  driverPhone: { 
    type: String, 
    required: true,
    match: [/^(25078|25079|25072|25073)\d{7}$/, 'Invalid driver phone number']
  },
  mechanicName: { 
    type: String, 
    required: true,
    match: [/^[a-zA-Z\s]+$/, 'Mechanic name must contain letters only']
  }
}, { timestamps: true });

export default mongoose.model('Car', carSchema);

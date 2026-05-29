import mongoose from 'mongoose';

const serviceRecordSchema = new mongoose.Schema({
  recordId: { type: Number, unique: true, sparse: true },
  carPlate: { type: String, required: true },
  serviceCode: { type: String, required: true },
  serviceDate: { 
    type: Date, 
    required: true,
    validate: {
      validator: function(v) {
        const d = new Date(v);
        d.setHours(0,0,0,0);
        const today = new Date();
        today.setHours(0,0,0,0);
        return d.getTime() === today.getTime();
      },
      message: 'Service date must be today'
    }
  },
  amountPaid: { 
    type: Number, 
    required: true,
    min: [0, 'Amount cannot be negative']
  },
  paymentDate: { 
    type: Date,
    validate: {
      validator: function(v) {
        if (!v) return true;
        return true; // Payment date can be any date when payment is actually made
      },
      message: 'Invalid payment date'
    }
  },
  paymentStatus: { type: String, required: true, enum: ['Pending', 'Partial', 'Paid'] }
}, { timestamps: true });

// Auto-increment recordId
serviceRecordSchema.pre('save', async function() {
  if (this.isNew || !this.recordId) {
    const lastRecord = await this.constructor.findOne({ recordId: { $exists: true, $ne: null } }, {}, { sort: { 'recordId': -1 } });
    this.recordId = lastRecord && lastRecord.recordId ? lastRecord.recordId + 1 : 1;
  }
});

export default mongoose.model('ServiceRecord', serviceRecordSchema);

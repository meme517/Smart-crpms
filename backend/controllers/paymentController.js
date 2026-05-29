import Payment from "../models/Payment.js";
import ServiceRecord from "../models/ServiceRecord.js";
import Service from "../models/Service.js";

export const createPayment = async (req, res) => {
  try {
    const { serviceRecordId, receivedBy } = req.body;
    
    // Convert serviceRecordId to number for querying
    const recordId = Number(serviceRecordId);
    if (isNaN(recordId)) {
      return res.status(400).json({ success: false, message: "Invalid service record ID" });
    }
    
    // Payment date is always today (when payment is actually made)
    const paymentDate = new Date();

    // Hardening: recordId must be a valid number (avoid type mismatch from form)
    if (!Number.isInteger(recordId) || recordId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid service record ID" });
    }

    // Fetch associated ServiceRecord and Service to get correct price
    const record = await ServiceRecord.findOne({ recordId });
    if (!record) {
      return res.status(404).json({ success: false, message: "Service record not found" });
    }

    const service = await Service.findOne({ serviceCode: record.serviceCode });
    if (!service) {
      return res.status(404).json({ success: false, message: "Service definition not found" });
    }

    const requiredAmount = service.servicePrice;

    // Create the payment record with enforced amount
    const payment = new Payment({
      serviceRecordId: recordId,
      paymentDate,
      receivedBy,
      amount: requiredAmount 
    });
    await payment.save();

    // Sync the associated ServiceRecord - car can now be released
    record.amountPaid = requiredAmount;
    record.paymentDate = paymentDate;
    record.paymentStatus = "Paid";

    await record.save();

    res.json({ success: true, data: payment });
  } catch (error) {
    console.error("createPayment error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPayments = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Load all payments with valid numeric receiptIds (avoid null/undefined duplicates)
    const payments = await Payment.find({ receiptId: { $type: "number" } });

    const sorted = payments.sort((a, b) => {
      const da = a.paymentDate ? Math.abs(new Date(a.paymentDate).getTime() - today.getTime()) : Number.MAX_SAFE_INTEGER;
      const db = b.paymentDate ? Math.abs(new Date(b.paymentDate).getTime() - today.getTime()) : Number.MAX_SAFE_INTEGER;
      if (da !== db) return da - db;
      return new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime();
    });

    // Map to match frontend expectations (and include readable references)
    const formattedPayments = await Promise.all(sorted.map(async (p) => {
      const record = await ServiceRecord.findOne({ recordId: p.serviceRecordId });
      const service = record ? await Service.findOne({ serviceCode: record.serviceCode }) : null;

      return {
        ...p.toObject(),
        id: p.receiptId,
        receipt_id: p.receiptId,
        payment_date: p.paymentDate,
        received_by: p.receivedBy,
        service_record_id: p.serviceRecordId,
        car_plate: record ? record.carPlate : undefined,
        service_name: service ? service.serviceName : undefined
      };
    }));

    res.json({ success: true, data: formattedPayments });
  } catch (error) {
    console.error("getPayments error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  receiptId: { type: Number, unique: true, sparse: true },
  serviceRecordId: { type: Number, required: true },
  paymentDate: { 
    type: Date, 
    required: true,
    default: Date.now
  },
  amount: { type: Number, required: true, min: 0 },
  receivedBy: { 
    type: String, 
    required: true,
    match: [/^[a-zA-Z\s]+$/, "Agent name must contain letters only"]
  }
}, { timestamps: true });

/**
 * Auto-increment receiptId
 * Use next() style to avoid async/next() middleware issues.
 */
paymentSchema.pre("save", async function () {
  // If already set (including non-null values), don't regenerate
  if (!this.isNew && this.receiptId != null) return;

  if (this.receiptId === undefined || this.receiptId === null) {
    // Only consider numeric receiptIds (prevents null/undefined from being picked up)
    const lastPayment = await this.constructor.findOne(
      { receiptId: { $type: "number" } },
      {},
      { sort: { receiptId: -1 } }
    );

    this.receiptId =
      lastPayment && typeof lastPayment.receiptId === "number"
        ? lastPayment.receiptId + 1
        : 1;
  }
});

export default mongoose.model("Payment", paymentSchema);

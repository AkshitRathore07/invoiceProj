const mongoose = require("mongoose");

const invoiceLineSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true,
    trim: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  lineTotal: {
    type: Number,
    required: true,
    min: 0,
  },
});

// Auto-calculate lineTotal before validation
invoiceLineSchema.pre("validate", function (next) {
  this.lineTotal = this.quantity * this.unitPrice;
  next();
});

const paymentSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
    min: 0.01,
  },
  paymentDate: {
    type: Date,
    default: Date.now,
  },
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },
    currency: {
      type: String,
      default: "USD",
      enum: ["USD", "EUR", "GBP", "INR", "JPY", "CAD", "AUD"],
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      default: "DRAFT",
      enum: ["DRAFT", "PAID", "OVERDUE"],
    },
    total: {
      type: Number,
      default: 0,
    },
    amountPaid: {
      type: Number,
      default: 0,
    },
    balanceDue: {
      type: Number,
      default: 0,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    lineItems: [invoiceLineSchema],
    payments: [paymentSchema],
  },
  { timestamps: true }
);

// Recalculate totals before saving
invoiceSchema.pre("save", function (next) {
  // Calculate each line total
  this.lineItems.forEach((item) => {
    item.lineTotal = item.quantity * item.unitPrice;
  });

  // Total = sum of line totals
  this.total = this.lineItems.reduce((sum, item) => sum + item.lineTotal, 0);

  // Amount paid = sum of payments
  this.amountPaid = this.payments.reduce((sum, p) => sum + p.amount, 0);

  // Balance due
  this.balanceDue = this.total - this.amountPaid;

  // Auto status: if fully paid -> PAID, if past due & unpaid -> OVERDUE
  if (this.balanceDue <= 0) {
    this.status = "PAID";
    this.balanceDue = 0;
  } else if (this.dueDate < new Date() && this.status !== "PAID") {
    this.status = "OVERDUE";
  }

  next();
});

module.exports = mongoose.model("Invoice", invoiceSchema);

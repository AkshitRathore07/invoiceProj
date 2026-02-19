const express = require("express");
const Invoice = require("../models/Invoice");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// All invoice routes require authentication
router.use(authMiddleware);

// GET /api/invoices - List all invoices (non-archived)
router.get("/", async (req, res) => {
  try {
    const { archived } = req.query;
    const filter = { isArchived: archived === "true" };
    const invoices = await Invoice.find(filter).sort({ createdAt: -1 });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/invoices/:id - Get invoice details
router.get("/:id", async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found." });
    }

    // Check overdue status on read
    if (
      invoice.status === "DRAFT" &&
      invoice.dueDate < new Date() &&
      invoice.balanceDue > 0
    ) {
      invoice.status = "OVERDUE";
      await invoice.save();
    }

    res.json({
      invoice: {
        id: invoice._id,
        invoiceNumber: invoice.invoiceNumber,
        customerName: invoice.customerName,
        customerEmail: invoice.customerEmail,
        currency: invoice.currency,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        status: invoice.status,
        total: invoice.total,
        amountPaid: invoice.amountPaid,
        balanceDue: invoice.balanceDue,
        isArchived: invoice.isArchived,
        createdAt: invoice.createdAt,
        updatedAt: invoice.updatedAt,
      },
      lineItems: invoice.lineItems,
      payments: invoice.payments,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/invoices - Create a new invoice
router.post("/", async (req, res) => {
  try {
    const {
      invoiceNumber,
      customerName,
      customerEmail,
      currency,
      issueDate,
      dueDate,
      lineItems,
    } = req.body;

    if (!invoiceNumber || !customerName || !dueDate || !lineItems?.length) {
      return res.status(400).json({
        error: "invoiceNumber, customerName, dueDate, and lineItems are required.",
      });
    }

    const invoice = await Invoice.create({
      invoiceNumber,
      customerName,
      customerEmail: customerEmail || "",
      currency: currency || "USD",
      issueDate: issueDate || new Date(),
      dueDate,
      lineItems,
    });

    res.status(201).json(invoice);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: "Invoice number already exists." });
    }
    res.status(500).json({ error: err.message });
  }
});

// POST /api/invoices/:id/payments - Add payment
router.post("/:id/payments", async (req, res) => {
  try {
    const { amount, paymentDate } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Amount must be greater than 0." });
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found." });
    }

    if (invoice.status === "PAID") {
      return res.status(400).json({ error: "Invoice is already fully paid." });
    }

    if (amount > invoice.balanceDue) {
      return res.status(400).json({
        error: `Amount exceeds balance due. Maximum payment: ${invoice.balanceDue}`,
      });
    }

    // Add payment to the embedded array
    invoice.payments.push({
      amount,
      paymentDate: paymentDate || new Date(),
    });

    // save() triggers the pre-save hook which recalculates totals & status
    await invoice.save();

    res.status(201).json({
      message:
        invoice.status === "PAID"
          ? "Payment added. Invoice is now fully paid!"
          : "Payment added successfully.",
      invoice: {
        id: invoice._id,
        status: invoice.status,
        total: invoice.total,
        amountPaid: invoice.amountPaid,
        balanceDue: invoice.balanceDue,
      },
      payment: invoice.payments[invoice.payments.length - 1],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/invoices/archive - Archive invoice
router.post("/:id/archive", async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found." });
    }

    invoice.isArchived = true;
    await invoice.save();

    res.json({ message: "Invoice archived.", invoiceId: invoice._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/invoices/:id/restore - Restore invoice
router.post("/:id/restore", async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found." });
    }

    invoice.isArchived = false;
    await invoice.save();

    res.json({ message: "Invoice restored.", invoiceId: invoice._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

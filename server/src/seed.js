require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Invoice = require("./models/Invoice");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await Invoice.deleteMany({});
    console.log("Cleared existing data");

    // Create demo user
    const user = await User.create({
      email: "demo@invoice.com",
      password: "password123",
      name: "Demo User",
    });
    console.log("Created user:", user.email);

    // Invoice 1 - DRAFT with no payments
    const inv1 = await Invoice.create({
      invoiceNumber: "INV-001",
      customerName: "Acme Enterprise",
      customerEmail: "acme@enterprise.com",
      currency: "USD",
      issueDate: new Date("2024-08-01"),
      dueDate: new Date("2025-08-27"),
      lineItems: [
        { description: "Web Design", quantity: 2, unitPrice: 500, lineTotal: 1000 },
        { description: "Rebranding", quantity: 1, unitPrice: 500, lineTotal: 500 },
        { description: "Marketing SEO", quantity: 1, unitPrice: 500, lineTotal: 500 },
      ],
    });
    console.log("Created invoice:", inv1.invoiceNumber, "| Total:", inv1.total);

    // Invoice 2 - Partial payment, EUR
    const inv2 = await Invoice.create({
      invoiceNumber: "INV-002",
      customerName: "Globex Corporation",
      customerEmail: "billing@globex.com",
      currency: "EUR",
      issueDate: new Date("2024-07-15"),
      dueDate: new Date("2025-09-15"),
      lineItems: [
        { description: "UI/UX Redesign", quantity: 3, unitPrice: 750, lineTotal: 2250 },
        { description: "Backend Development", quantity: 1, unitPrice: 1500, lineTotal: 1500 },
      ],
      payments: [{ amount: 1000, paymentDate: new Date("2024-07-20") }],
    });
    console.log("Created invoice:", inv2.invoiceNumber, "| Total:", inv2.total, "| Paid:", inv2.amountPaid);

    // Invoice 3 - Fully paid
    const inv3 = await Invoice.create({
      invoiceNumber: "INV-003",
      customerName: "Wayne Industries",
      customerEmail: "accounts@wayne.com",
      currency: "USD",
      issueDate: new Date("2024-06-01"),
      dueDate: new Date("2024-07-01"),
      lineItems: [
        { description: "Logo Design", quantity: 1, unitPrice: 800, lineTotal: 800 },
        { description: "Business Card Design", quantity: 2, unitPrice: 200, lineTotal: 400 },
      ],
      payments: [
        { amount: 600, paymentDate: new Date("2024-06-10") },
        { amount: 600, paymentDate: new Date("2024-06-25") },
      ],
    });
    console.log("Created invoice:", inv3.invoiceNumber, "| Status:", inv3.status);

    // Invoice 4 - Overdue (past due date, unpaid)
    const inv4 = await Invoice.create({
      invoiceNumber: "INV-004",
      customerName: "Stark Technologies",
      customerEmail: "pay@stark.com",
      currency: "GBP",
      issueDate: new Date("2024-01-01"),
      dueDate: new Date("2024-02-01"),
      lineItems: [
        { description: "Consulting", quantity: 5, unitPrice: 300, lineTotal: 1500 },
      ],
    });
    console.log("Created invoice:", inv4.invoiceNumber, "| Status:", inv4.status);

    console.log("\nSeed completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import PaymentModal from "../components/PaymentModal";
import api from "../utils/api";
import { formatCurrency, formatDate, getCurrencyInfo } from "../utils/helpers";
import {
  ArrowLeft,
  Archive,
  RotateCcw,
  Plus,
  Calendar,
  User,
  Hash,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/invoices/${id}`);
      setData(res.data);
    } catch (err) {
      toast.error("Failed to load invoice");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const handleArchive = async () => {
    try {
      await api.post(`/invoices/${id}/archive`);
      toast.success("Invoice archived");
      fetchInvoice();
    } catch {
      toast.error("Failed to archive");
    }
  };

  const handleRestore = async () => {
    try {
      await api.post(`/invoices/${id}/restore`);
      toast.success("Invoice restored");
      fetchInvoice();
    } catch {
      toast.error("Failed to restore");
    }
  };

  const handlePaymentAdded = () => {
    setShowPaymentModal(false);
    fetchInvoice();
  };

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div className="loader">
            <div className="spinner" />
          </div>
        </main>
      </div>
    );
  }

  if (!data) return null;

  const { invoice, lineItems, payments } = data;
  const currInfo = getCurrencyInfo(invoice.currency);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h2 style={{ margin: 0 }}>{invoice.invoiceNumber}</h2>
                <span
                  className={`badge badge-${invoice.status.toLowerCase()}`}
                >
                  {invoice.status}
                </span>
              </div>
              <span
                style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}
              >
                {invoice.customerName}
                {invoice.customerEmail ? ` · ${invoice.customerEmail}` : ""}
              </span>
            </div>
          </div>
          <div className="page-header-actions">
            {invoice.isArchived ? (
              <button className="btn btn-secondary" onClick={handleRestore}>
                <RotateCcw size={15} /> Restore
              </button>
            ) : (
              <button className="btn btn-secondary" onClick={handleArchive}>
                <Archive size={15} /> Archive
              </button>
            )}
            {invoice.status !== "PAID" && (
              <button
                className="btn btn-primary"
                onClick={() => setShowPaymentModal(true)}
              >
                <Plus size={15} /> Add Payment
              </button>
            )}
          </div>
        </div>

        {/* Two-column Grid */}
        <div className="invoice-grid">
          {/* Left: Invoice Details */}
          <div>
            {/* Invoice Info Card */}
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="card-title">Invoice Details</div>
              <div className="detail-row">
                <span className="detail-label">
                  <Hash size={14} style={{ display: "inline", verticalAlign: -2, marginRight: 4 }} />
                  Invoice Number
                </span>
                <span className="detail-value">{invoice.invoiceNumber}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">
                  <User size={14} style={{ display: "inline", verticalAlign: -2, marginRight: 4 }} />
                  Customer
                </span>
                <span className="detail-value">{invoice.customerName}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">
                  <Calendar size={14} style={{ display: "inline", verticalAlign: -2, marginRight: 4 }} />
                  Issue Date
                </span>
                <span className="detail-value">{formatDate(invoice.issueDate)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">
                  <Calendar size={14} style={{ display: "inline", verticalAlign: -2, marginRight: 4 }} />
                  Due Date
                </span>
                <span className="detail-value">{formatDate(invoice.dueDate)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Currency</span>
                <span className="detail-value">
                  {currInfo.flag} {currInfo.name} ({invoice.currency})
                </span>
              </div>
            </div>

            {/* Line Items Card */}
            <div className="card">
              <div className="card-title">Invoice Items</div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th style={{ textAlign: "center" }}>QTY</th>
                      <th style={{ textAlign: "right" }}>Unit Price</th>
                      <th style={{ textAlign: "right" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item, idx) => (
                      <tr key={item._id || idx}>
                        <td>{item.description}</td>
                        <td style={{ textAlign: "center" }}>{item.quantity}</td>
                        <td style={{ textAlign: "right" }}>
                          {formatCurrency(item.unitPrice, invoice.currency)}
                        </td>
                        <td style={{ textAlign: "right", fontWeight: 600 }}>
                          {formatCurrency(item.lineTotal, invoice.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="totals-section">
                <div className="totals-row">
                  <span className="label">Subtotal</span>
                  <span className="value">
                    {formatCurrency(invoice.total, invoice.currency)}
                  </span>
                </div>
                <div className="totals-row">
                  <span className="label">Amount Paid</span>
                  <span className="value" style={{ color: "var(--accent-green)" }}>
                    −{formatCurrency(invoice.amountPaid, invoice.currency)}
                  </span>
                </div>
                <div className="totals-row total-final">
                  <span className="label">Balance Due</span>
                  <span className="value">
                    {formatCurrency(invoice.balanceDue, invoice.currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Preview & Payments */}
          <div>
            {/* Preview Card (inspired by the Monefy reference) */}
            <div
              className="card"
              style={{
                marginBottom: 24,
                background: "var(--border-light)",
                border: "2px solid var(--border-color)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 20,
                }}
              >
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
                    Invoice
                  </h3>
                  <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    Invoice Number&nbsp;&nbsp;
                    <strong style={{ color: "var(--text-primary)" }}>
                      {invoice.invoiceNumber}
                    </strong>
                  </p>
                </div>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: "var(--accent-green)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  IN
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 16,
                  padding: 14,
                  background: "white",
                  borderRadius: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 2 }}>
                    Billed to
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {invoice.customerName}
                  </div>
                  {invoice.customerEmail && (
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      {invoice.customerEmail}
                    </div>
                  )}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 2 }}>
                    Due date
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {formatDate(invoice.dueDate)}
                  </div>
                </div>
              </div>

              {/* Mini line items table */}
              <div
                style={{
                  background: "white",
                  borderRadius: 10,
                  overflow: "hidden",
                  marginBottom: 16,
                }}
              >
                <table style={{ fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th style={{ padding: "8px 12px", fontSize: 11 }}>Items</th>
                      <th style={{ padding: "8px 12px", fontSize: 11, textAlign: "center" }}>QTY</th>
                      <th style={{ padding: "8px 12px", fontSize: 11, textAlign: "right" }}>Rate</th>
                      <th style={{ padding: "8px 12px", fontSize: 11, textAlign: "right" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ padding: "8px 12px", fontSize: 12 }}>
                          {item.description}
                        </td>
                        <td style={{ padding: "8px 12px", fontSize: 12, textAlign: "center" }}>
                          {item.quantity}
                        </td>
                        <td style={{ padding: "8px 12px", fontSize: 12, textAlign: "right" }}>
                          {formatCurrency(item.unitPrice, invoice.currency)}
                        </td>
                        <td
                          style={{
                            padding: "8px 12px",
                            fontSize: 12,
                            textAlign: "right",
                            fontWeight: 600,
                          }}
                        >
                          {formatCurrency(item.lineTotal, invoice.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Preview totals */}
              <div
                style={{
                  background: "white",
                  borderRadius: 10,
                  padding: "12px 16px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12,
                    marginBottom: 6,
                  }}
                >
                  <span style={{ color: "var(--text-muted)" }}>Subtotal</span>
                  <span style={{ fontWeight: 600 }}>
                    {formatCurrency(invoice.total, invoice.currency)}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12,
                    marginBottom: 6,
                  }}
                >
                  <span style={{ color: "var(--text-muted)" }}>Paid</span>
                  <span style={{ fontWeight: 600, color: "var(--accent-green)" }}>
                    {formatCurrency(invoice.amountPaid, invoice.currency)}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 14,
                    borderTop: "2px solid var(--border-color)",
                    paddingTop: 8,
                    marginTop: 4,
                  }}
                >
                  <span style={{ fontWeight: 700 }}>Total Due</span>
                  <span style={{ fontWeight: 700, color: "var(--accent-green)", fontSize: 16 }}>
                    {formatCurrency(invoice.balanceDue, invoice.currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payments Card */}
            <div className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <div className="card-title" style={{ marginBottom: 0 }}>
                  Payments ({payments.length})
                </div>
                {invoice.status !== "PAID" && (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => setShowPaymentModal(true)}
                  >
                    <Plus size={14} /> Add
                  </button>
                )}
              </div>

              {payments.length === 0 ? (
                <div className="empty-state" style={{ padding: 24 }}>
                  <CreditCard size={36} />
                  <h3>No payments yet</h3>
                  <p style={{ fontSize: 13 }}>Payments will appear here</p>
                </div>
              ) : (
                payments.map((payment, idx) => (
                  <div className="payment-item" key={payment._id || idx}>
                    <div className="payment-info">
                      <div className="payment-icon">
                        <CheckCircle2 size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>
                          Payment #{idx + 1}
                        </div>
                        <div className="payment-date">
                          {formatDate(payment.paymentDate)}
                        </div>
                      </div>
                    </div>
                    <div className="payment-amount">
                      +{formatCurrency(payment.amount, invoice.currency)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          invoiceId={id}
          balanceDue={invoice.balanceDue}
          currency={invoice.currency}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentAdded}
        />
      )}
    </div>
  );
}

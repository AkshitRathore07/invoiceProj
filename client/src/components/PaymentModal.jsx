import { useState } from "react";
import api from "../utils/api";
import { formatCurrency } from "../utils/helpers";
import { X, DollarSign } from "lucide-react";
import toast from "react-hot-toast";

export default function PaymentModal({
  invoiceId,
  balanceDue,
  currency,
  onClose,
  onSuccess,
}) {
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (numAmount > balanceDue) {
      toast.error(`Amount cannot exceed balance due: ${formatCurrency(balanceDue, currency)}`);
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(`/invoices/${invoiceId}/payments`, {
        amount: numAmount,
        paymentDate,
      });
      toast.success(res.data.message);
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.error || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Payment</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            background: "var(--accent-green-bg)",
            borderRadius: 10,
            padding: "14px 16px",
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <DollarSign size={18} style={{ color: "var(--accent-green)" }} />
          <div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Balance Due
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "var(--accent-green)",
              }}
            >
              {formatCurrency(balanceDue, currency)}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Payment Amount</label>
            <input
              type="number"
              className="form-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0.01"
              max={balanceDue}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Payment Date</label>
            <input
              type="date"
              className="form-input"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              required
            />
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Processing..." : "Add Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import api from "../utils/api";
import { getAllCurrencies } from "../utils/helpers";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

const CURRENCIES = getAllCurrencies();

const emptyLine = { description: "", quantity: 1, unitPrice: 0 };

export default function NewInvoice() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    invoiceNumber: "",
    customerName: "",
    customerEmail: "",
    currency: "USD",
    dueDate: "",
  });
  const [lineItems, setLineItems] = useState([{ ...emptyLine }]);

  const updateLine = (index, field, value) => {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: value };
    setLineItems(updated);
  };

  const addLine = () => setLineItems([...lineItems, { ...emptyLine }]);

  const removeLine = (index) => {
    if (lineItems.length === 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const calcTotal = () =>
    lineItems.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.invoiceNumber || !form.customerName || !form.dueDate) {
      toast.error("Fill in all required fields");
      return;
    }
    if (lineItems.some((l) => !l.description || l.quantity <= 0 || l.unitPrice <= 0)) {
      toast.error("Fill in all line item fields");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/invoices", {
        ...form,
        lineItems: lineItems.map((l) => ({
          description: l.description,
          quantity: Number(l.quantity),
          unitPrice: Number(l.unitPrice),
          lineTotal: Number(l.quantity) * Number(l.unitPrice),
        })),
      });
      toast.success("Invoice created!");
      navigate(`/invoices/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create invoice");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => navigate("/dashboard")}
            >
              <ArrowLeft size={18} />
            </button>
            <h2>New Invoice</h2>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="invoice-grid">
            {/* Left: Form */}
            <div>
              <div className="card" style={{ marginBottom: 24 }}>
                <div className="card-title">Invoice Details</div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Invoice Number *</label>
                    <input
                      className="form-input"
                      value={form.invoiceNumber}
                      onChange={(e) =>
                        setForm({ ...form, invoiceNumber: e.target.value })
                      }
                      placeholder="INV-005"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Due Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={form.dueDate}
                      onChange={(e) =>
                        setForm({ ...form, dueDate: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Customer Name *</label>
                    <input
                      className="form-input"
                      value={form.customerName}
                      onChange={(e) =>
                        setForm({ ...form, customerName: e.target.value })
                      }
                      placeholder="Acme Inc."
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Customer Email</label>
                    <input
                      type="email"
                      className="form-input"
                      value={form.customerEmail}
                      onChange={(e) =>
                        setForm({ ...form, customerEmail: e.target.value })
                      }
                      placeholder="client@example.com"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Currency</label>
                  <select
                    className="form-input"
                    value={form.currency}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value })
                    }
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Line Items */}
              <div className="card">
                <div className="card-title">Invoice Items</div>

                {lineItems.map((line, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
                      gap: 10,
                      marginBottom: 10,
                      alignItems: "end",
                    }}
                  >
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      {idx === 0 && (
                        <label className="form-label">Description</label>
                      )}
                      <input
                        className="form-input"
                        value={line.description}
                        onChange={(e) =>
                          updateLine(idx, "description", e.target.value)
                        }
                        placeholder="Web Design"
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      {idx === 0 && <label className="form-label">QTY</label>}
                      <input
                        type="number"
                        className="form-input"
                        value={line.quantity}
                        onChange={(e) =>
                          updateLine(idx, "quantity", e.target.value)
                        }
                        min="1"
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      {idx === 0 && <label className="form-label">Rate</label>}
                      <input
                        type="number"
                        className="form-input"
                        value={line.unitPrice}
                        onChange={(e) =>
                          updateLine(idx, "unitPrice", e.target.value)
                        }
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      {idx === 0 && (
                        <label className="form-label">Total</label>
                      )}
                      <input
                        className="form-input"
                        value={(line.quantity * line.unitPrice).toFixed(2)}
                        disabled
                        style={{ background: "var(--border-light)" }}
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeLine(idx)}
                      style={{ marginBottom: 2 }}
                      disabled={lineItems.length === 1}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={addLine}
                  style={{ color: "var(--accent-green)", marginTop: 8 }}
                >
                  <Plus size={14} /> Add Item
                </button>

                <div className="totals-section">
                  <div className="totals-row total-final">
                    <span className="label">Total</span>
                    <span className="value">${calcTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Action */}
            <div>
              <div className="card">
                <div className="card-title">Actions</div>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: "100%", justifyContent: "center" }}
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Invoice"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    marginTop: 10,
                  }}
                  onClick={() => navigate("/dashboard")}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}

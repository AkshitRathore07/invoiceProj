import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import api from "../utils/api";
import { formatCurrency, formatDate } from "../utils/helpers";
import {
  FileText,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  Plus,
  Eye,
  Archive,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const navigate = useNavigate();

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/invoices?archived=${showArchived}`);
      setInvoices(res.data);
    } catch (err) {
      toast.error("Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [showArchived]);

  const handleArchive = async (id, e) => {
    e.stopPropagation();
    try {
      await api.post(`/invoices/${id}/archive`);
      toast.success("Invoice archived");
      fetchInvoices();
    } catch (err) {
      toast.error("Failed to archive");
    }
  };

  const handleRestore = async (id, e) => {
    e.stopPropagation();
    try {
      await api.post(`/invoices/${id}/restore`);
      toast.success("Invoice restored");
      fetchInvoices();
    } catch (err) {
      toast.error("Failed to restore");
    }
  };

  const stats = {
    total: invoices.length,
    totalAmount: invoices.reduce((s, i) => s + i.total, 0),
    paid: invoices.filter((i) => i.status === "PAID").length,
    overdue: invoices.filter((i) => i.status === "OVERDUE").length,
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h2>Dashboard</h2>
          <div className="page-header-actions">
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setShowArchived(!showArchived)}
            >
              {showArchived ? "Show Active" : "Show Archived"}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => navigate("/invoices/new")}
            >
              <Plus size={16} /> New Invoice
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{ background: "var(--accent-blue-bg)", color: "var(--accent-blue)" }}
            >
              <FileText size={20} />
            </div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Invoices</div>
          </div>
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{ background: "var(--accent-green-bg)", color: "var(--accent-green)" }}
            >
              <DollarSign size={20} />
            </div>
            <div className="stat-value">
              ${stats.totalAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
            <div className="stat-label">Total Amount</div>
          </div>
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{ background: "var(--accent-green-bg)", color: "var(--accent-green)" }}
            >
              <CheckCircle size={20} />
            </div>
            <div className="stat-value">{stats.paid}</div>
            <div className="stat-label">Paid</div>
          </div>
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{ background: "var(--accent-red-bg)", color: "var(--accent-red)" }}
            >
              <AlertTriangle size={20} />
            </div>
            <div className="stat-value">{stats.overdue}</div>
            <div className="stat-label">Overdue</div>
          </div>
        </div>

        {/* Invoice List */}
        <div className="card">
          <div className="card-title">
            {showArchived ? "Archived Invoices" : "Invoices"}
          </div>

          {loading ? (
            <div className="loader">
              <div className="spinner" />
            </div>
          ) : invoices.length === 0 ? (
            <div className="empty-state">
              <FileText size={48} />
              <h3>No invoices found</h3>
              <p>
                {showArchived
                  ? "No archived invoices"
                  : "Create your first invoice to get started"}
              </p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Total</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr
                      key={inv._id}
                      onClick={() => navigate(`/invoices/${inv._id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      <td style={{ fontWeight: 600 }}>{inv.invoiceNumber}</td>
                      <td>{inv.customerName}</td>
                      <td>
                        <span
                          className={`badge badge-${inv.status.toLowerCase()}`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td>{formatDate(inv.dueDate)}</td>
                      <td>{formatCurrency(inv.total, inv.currency)}</td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/invoices/${inv._id}`);
                          }}
                          title="View"
                        >
                          <Eye size={15} />
                        </button>
                        {showArchived ? (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={(e) => handleRestore(inv._id, e)}
                            title="Restore"
                          >
                            <RotateCcw size={15} />
                          </button>
                        ) : (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={(e) => handleArchive(inv._id, e)}
                            title="Archive"
                          >
                            <Archive size={15} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

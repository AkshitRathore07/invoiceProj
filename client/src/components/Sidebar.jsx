import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  FileText,
  LogOut,
  Plus,
} from "lucide-react";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "U";

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">IN</div>
        <h1>Invoicer</h1>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Main Menu</div>
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/dashboard">
              <LayoutDashboard size={18} />
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/invoices/new">
              <Plus size={18} />
              New Invoice
            </NavLink>
          </li>
        </ul>
      </div>

      <div className="sidebar-section" style={{ marginTop: "auto" }}>
        <ul className="sidebar-nav">
          <li>
            <button onClick={handleLogout}>
              <LogOut size={18} />
              Logout
            </button>
          </li>
        </ul>
      </div>

      <div className="sidebar-user">
        <div className="sidebar-user-avatar">{initials}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.name}</div>
          <div className="sidebar-user-email">{user?.email}</div>
        </div>
      </div>
    </aside>
  );
}

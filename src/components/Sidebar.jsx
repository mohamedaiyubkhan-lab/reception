
import React from "react";

import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Stethoscope,
  LogOut,
} from "lucide-react";
import "../styles/Sidebar.css";
const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Patient Registration", icon: Users },
  { name: "Appointments", icon: CalendarDays },
  { name: "Doctors", icon: Stethoscope },
];

function Sidebar({ activePage, setActivePage }) {
  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (confirmLogout) {
      localStorage.removeItem("billingUser");
      localStorage.removeItem("billingAuth");
      sessionStorage.clear();
      window.location.href = "http://localhost:5174/";
    }
  };
  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <h2>🏥 Semasa Care</h2>
        <p>Hospital Management</p>
      </div>

      <div className="sidebar-menu">
        <h4>MAIN MENU</h4>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.name}
              onClick={() => setActivePage(item.name)}
              className={`menu-item ${activePage === item.name ? "active" : ""
                }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* <div className="sidebar-logout">
        <LogOut size={19} />
        <span>Logout</span>
      </div> */}
      <button
        type="button"
        className="nav-item logout-item"
        onClick={handleLogout}
      >
        {/* <LogOut size={19} /> */}
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;

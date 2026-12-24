import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  UserPlus,
  CalendarDays,
  Users,
  FolderOpen,
  ChartColumn,
  Stethoscope,
  Hospital
} from "lucide-react";

import "./Sidebar.css";

function Sidebar() {

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Patient Register", path: "/patients", icon: UserPlus },
    { name: "Appointment", path: "/appointments", icon: CalendarDays },
    { name: "Queue Management", path: "/queue", icon: Users },
    { name: "Patient Record", path: "/records", icon: FolderOpen },
    { name: "Report", path: "/reports", icon: ChartColumn },
    { name: "Doctor Availability", path: "/doctors", icon: Stethoscope }
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <Hospital size={30} />

        <div>
          <h2>City Care</h2>
          <span>Hospital Management</span>
        </div>
      </div>

      <div className="sidebar-menu-title">
        MAIN MENU
      </div>

      <nav className="sidebar-menu">

        {menuItems.map((item) => {

          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
              }
            >

              <Icon size={20} />

              <span>{item.name}</span>

            </NavLink>
          );

        })}

      </nav>

      <div className="sidebar-footer">
        <p>City Care Hospital</p>
        <small>Reception Management System</small>
      </div>

    </aside>
  );
}

export default Sidebar;
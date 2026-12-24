import { Search, Bell, UserCircle } from "lucide-react";

import "./Header.css";

function Header() {

  return (
    <header className="header">

      <div className="header-left">

        <h2>Reception Dashboard</h2>

        <p>
          Welcome back! Manage your hospital activities.
        </p>

      </div>

      <div className="header-right">

        <div className="search-box">

          <Search size={18} />

          <input
            type="text"
            placeholder="Search here..."
          />

        </div>

        <button className="notification-btn">
          <Bell size={20} />
        </button>

        <div className="profile">

          <UserCircle size={35} />

          <div>
            <h4>Reception Admin</h4>
            <span>Receptionist</span>
          </div>

        </div>

      </div>

    </header>
  );
}

export default Header;
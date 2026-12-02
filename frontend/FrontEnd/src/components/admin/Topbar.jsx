import React from "react";
import { Search, Bell, UserCircle2 } from "lucide-react";

const Topbar = () => {
  return (
    <header className="topbar">

      <div className="topbar-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search users, posts, movies..."
        />
      </div>

      <div className="topbar-right">

        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-count">5</span>
        </button>

        <div className="admin-profile">
          <UserCircle2 size={42} />

          <div>
            <h4>Bhavya</h4>
            <p>Super Admin</p>
          </div>
        </div>

      </div>

    </header>
  );
};

export default Topbar;
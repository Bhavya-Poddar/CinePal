import React from "react";
import {
  LayoutDashboard,
  Users,
  Film,
  FileText,
  Flag,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>
          🎬 <span>CinePal</span>
        </h2>
        <p>Admin Panel</p>
      </div>

      <nav className="sidebar-menu">
        <a href="#dashboard" className="active">
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </a>

        <a href="#users">
          <Users size={20} />
          <span>Users</span>
        </a>

        <a href="#movies">
          <Film size={20} />
          <span>Movies</span>
        </a>

        <a href="#posts">
          <FileText size={20} />
          <span>Posts</span>
        </a>

        <a href="#reports">
          <Flag size={20} />
          <span>Reports</span>
        </a>

        <a href="#analytics">
          <BarChart3 size={20} />
          <span>Analytics</span>
        </a>

        <a href="#settings">
          <Settings size={20} />
          <span>Settings</span>
        </a>
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn">
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
import React, { useState } from "react";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  Ban,
} from "lucide-react";

const UsersTable = () => {
  const [search, setSearch] = useState("");

  const users = [
    {
      id: 1,
      name: "Bhavya Poddar",
      email: "bhavya@gmail.com",
      role: "Admin",
      status: "Active",
      avatar: "https://i.pravatar.cc/50?img=1",
    },
    {
      id: 2,
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      role: "User",
      status: "Active",
      avatar: "https://i.pravatar.cc/50?img=2",
    },
    {
      id: 3,
      name: "Priya Singh",
      email: "priya@gmail.com",
      role: "User",
      status: "Banned",
      avatar: "https://i.pravatar.cc/50?img=3",
    },
    {
      id: 4,
      name: "Aman Verma",
      email: "aman@gmail.com",
      role: "Moderator",
      status: "Active",
      avatar: "https://i.pravatar.cc/50?img=4",
    },
    {
      id: 5,
      name: "Neha Kapoor",
      email: "neha@gmail.com",
      role: "User",
      status: "Inactive",
      avatar: "https://i.pravatar.cc/50?img=5",
    },
  ];

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="table-card">

      <div className="table-header">

        <h2>👥 User Management</h2>

        <div className="table-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search User..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

      </div>

      <table className="admin-table">

        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>

          {filteredUsers.map((user) => (
            <tr key={user.id}>

              <td className="user-cell">

                <img
                  src={user.avatar}
                  alt={user.name}
                  className="avatar"
                />

                <span>{user.name}</span>

              </td>

              <td>{user.email}</td>

              <td>
                <span className={`role ${user.role.toLowerCase()}`}>
                  {user.role}
                </span>
              </td>

              <td>
                <span
                  className={`status ${user.status.toLowerCase()}`}
                >
                  {user.status}
                </span>
              </td>

              <td>

                <div className="action-buttons">

                  <button className="view-btn">
                    <Eye size={18} />
                  </button>

                  <button className="edit-btn">
                    <Pencil size={18} />
                  </button>

                  <button className="ban-btn">
                    <Ban size={18} />
                  </button>

                  <button className="delete-btn">
                    <Trash2 size={18} />
                  </button>

                </div>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
};

export default UsersTable;
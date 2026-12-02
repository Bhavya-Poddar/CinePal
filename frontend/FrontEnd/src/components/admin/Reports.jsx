import React from "react";
import { Eye, Trash2, CheckCircle, Flag } from "lucide-react";

const reports = [
  {
    id: 1,
    reportedBy: "Rahul Sharma",
    type: "Post",
    target: "Offensive language in movie discussion",
    reason: "Hate Speech",
    date: "31 Jul 2026",
    status: "Pending",
  },
  {
    id: 2,
    reportedBy: "Neha Kapoor",
    type: "Comment",
    target: "Spam links in comments",
    reason: "Spam",
    date: "30 Jul 2026",
    status: "Pending",
  },
  {
    id: 3,
    reportedBy: "Aman Verma",
    type: "User",
    target: "Fake Profile",
    reason: "Impersonation",
    date: "29 Jul 2026",
    status: "Resolved",
  },
];

const Reports = () => {
  return (
    <div className="table-card">

      <div className="table-header">
        <h2>🚩 Reported Content</h2>
      </div>

      <table className="admin-table">

        <thead>
          <tr>
            <th>Reported By</th>
            <th>Type</th>
            <th>Target</th>
            <th>Reason</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>

          {reports.map((report) => (
            <tr key={report.id}>

              <td>{report.reportedBy}</td>

              <td>
                <span className="role moderator">
                  {report.type}
                </span>
              </td>

              <td>{report.target}</td>

              <td>{report.reason}</td>

              <td>{report.date}</td>

              <td>
                <span
                  className={`status ${
                    report.status === "Resolved"
                      ? "active"
                      : "inactive"
                  }`}
                >
                  {report.status}
                </span>
              </td>

              <td>

                <div className="action-buttons">

                  <button className="view-btn">
                    <Eye size={18} />
                  </button>

                  <button className="edit-btn">
                    <CheckCircle size={18} />
                  </button>

                  <button className="report-btn">
                    <Flag size={18} />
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

export default Reports;
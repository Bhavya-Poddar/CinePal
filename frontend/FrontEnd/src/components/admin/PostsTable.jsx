import React, { useState } from "react";
import {
  Search,
  Eye,
  Trash2,
  Flag,
  Heart,
  MessageCircle,
} from "lucide-react";

const PostsTable = () => {
  const [search, setSearch] = useState("");

  const posts = [
    {
      id: 1,
      user: "Bhavya Poddar",
      content: "Interstellar is still one of the greatest sci-fi movies ever made!",
      likes: 342,
      comments: 56,
      reports: 0,
      date: "31 Jul 2026",
    },
    {
      id: 2,
      user: "Rahul Sharma",
      content: "Batman Begins is better than The Dark Knight. Change my mind.",
      likes: 210,
      comments: 81,
      reports: 3,
      date: "30 Jul 2026",
    },
    {
      id: 3,
      user: "Priya Singh",
      content: "Any recommendations for psychological thriller movies?",
      likes: 154,
      comments: 22,
      reports: 1,
      date: "29 Jul 2026",
    },
    {
      id: 4,
      user: "Aman Verma",
      content: "Marvel Phase 3 was peak MCU 🔥",
      likes: 421,
      comments: 93,
      reports: 5,
      date: "28 Jul 2026",
    },
  ];

  const filteredPosts = posts.filter(
    (post) =>
      post.user.toLowerCase().includes(search.toLowerCase()) ||
      post.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="table-card">

      <div className="table-header">
        <h2>📝 Community Posts</h2>

        <div className="table-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <table className="admin-table">

        <thead>
          <tr>
            <th>User</th>
            <th>Post</th>
            <th>Likes</th>
            <th>Comments</th>
            <th>Reports</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>

          {filteredPosts.map((post) => (
            <tr key={post.id}>

              <td>{post.user}</td>

              <td className="post-preview">
                {post.content}
              </td>

              <td>
                <div className="table-icon">
                  <Heart size={16} />
                  {post.likes}
                </div>
              </td>

              <td>
                <div className="table-icon">
                  <MessageCircle size={16} />
                  {post.comments}
                </div>
              </td>

              <td>
                <span
                  className={`report-badge ${
                    post.reports > 0 ? "danger" : "safe"
                  }`}
                >
                  {post.reports}
                </span>
              </td>

              <td>{post.date}</td>

              <td>

                <div className="action-buttons">

                  <button className="view-btn">
                    <Eye size={18} />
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

export default PostsTable;
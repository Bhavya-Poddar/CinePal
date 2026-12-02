import React from "react";
import {
  Users,
  Film,
  FileText,
  Heart,
  Eye,
  Flag,
} from "lucide-react";

const stats = [
  {
    title: "Total Users",
    value: "1,284",
    icon: <Users size={28} />,
    color: "#2563eb",
  },
  {
    title: "Movies",
    value: "8,532",
    icon: <Film size={28} />,
    color: "#9c3025",
  },
  {
    title: "Community Posts",
    value: "2,145",
    icon: <FileText size={28} />,
    color: "#10b981",
  },
  {
    title: "Likes",
    value: "18,491",
    icon: <Heart size={28} />,
    color: "#ec4899",
  },
  {
    title: "Today's Visitors",
    value: "356",
    icon: <Eye size={28} />,
    color: "#f59e0b",
  },
  {
    title: "Reports",
    value: "12",
    icon: <Flag size={28} />,
    color: "#ef4444",
  },
];

const StatsCards = () => {
  return (
    <div className="stats-grid">
      {stats.map((card, index) => (
        <div
          key={index}
          className="stats-card"
          style={{
            borderLeft: `5px solid ${card.color}`,
          }}
        >
          <div
            className="stats-icon"
            style={{
              background: card.color,
            }}
          >
            {card.icon}
          </div>

          <div className="stats-info">
            <h2>{card.value}</h2>
            <p>{card.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
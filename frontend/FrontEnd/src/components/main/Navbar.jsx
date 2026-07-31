import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getUnreadCount } from "../../services/communityService";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [unread, setUnread] = useState(0);

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await getUnreadCount();

        setUnread(
          res?.data?.count ??
          res?.count ??
          0
        );
      } catch {
        setUnread(0);
      }
    };

    fetchUnread();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const links = [
    { to: "/main", label: "Home" },
    { to: "/community", label: "Community" },
    { to: "/watchlist", label: "Watchlist" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <Link
          to="/main"
          className="text-2xl font-bold text-white"
        >
          🎬 CinePal
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-2">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`rounded-xl px-4 py-2 transition ${
                isActive(link.to)
                  ? "bg-[#9c3025] text-white"
                  : "text-gray-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">

          {/* Notifications */}
          <Link
            to="/notifications"
            className="relative rounded-full p-2 text-xl transition hover:bg-white/10"
          >
            🔔
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] text-white">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </Link>

          {/* Profile */}
              <Link
            to="/profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#9c3025] font-bold text-white transition hover:bg-[#84281e]"
            >
            {currentUser?.name?.charAt(0)?.toUpperCase() || "U"}
            </Link>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="rounded-xl border border-white/10 px-4 py-2 text-white transition hover:bg-white/10"
          >
            Logout
          </button>

        </div>
      </div>
    </nav>
  );
}
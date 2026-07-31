import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getNotifications,
  markAllRead,
  markRead,
} from "../services/communityService";
import bg from "../assets/cinepal.jpg";

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const typeIcon = { like: "❤️", comment: "💬", follow: "👤" };

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getNotifications();
        setNotifications(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkOne = async (id) => {
    try {
      await markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <section className="relative min-h-screen overflow-hidden bg-black">
      <img
        src={bg}
        alt="bg"
        className="fixed inset-0 h-full w-full object-cover opacity-60"
      />
      <div className="fixed inset-0 bg-black/60" />

      <div className="relative mx-auto max-w-2xl px-4 py-10">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold text-white">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <p className="mt-1 text-sm text-white/40">
                {unreadCount} unread
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-white/50 transition hover:border-white/30 hover:text-white"
            >
              Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-[#9c3025]" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-[24px] border border-white/10 bg-white/5 py-20 text-center backdrop-blur-md">
            <p className="text-4xl">🔔</p>
            <p className="mt-4 text-white/40">No notifications yet.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => {
                  handleMarkOne(n._id);
                  if (n.type === "follow") navigate(`/profile/${n.sender?._id}`);
                  else if (n.post) navigate(`/community`);
                }}
                className={`cursor-pointer rounded-[20px] border p-5 backdrop-blur-md transition hover:border-white/20 ${
                  n.read
                    ? "border-white/5 bg-white/5"
                    : "border-[#9c3025]/30 bg-[#9c3025]/10"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl">
                    {typeIcon[n.type]}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-white/80">
                      <span className="font-semibold text-white">
                        {n.sender?.name}
                      </span>{" "}
                      {n.message.replace(n.sender?.name, "").trim()}
                    </p>
                    <p className="mt-1 text-xs text-white/30">
                      {timeAgo(n.createdAt)}
                    </p>
                  </div>
                  {!n.read && (
                    <div className="h-2 w-2 shrink-0 rounded-full bg-[#9c3025]" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

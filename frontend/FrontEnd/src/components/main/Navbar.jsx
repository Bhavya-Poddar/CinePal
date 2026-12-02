import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Bell, Clapperboard, Compass, Film, LogOut, Search, Bookmark, Menu, X, Users, MessageCircle, Sparkles, Gift, ChevronDown } from "lucide-react";
import { getUnreadCount } from "../../services/communityService";
import { disconnectChatSocket, getChatSocket } from "../../services/realtime";
import { avatarUrl } from "../../utils/avatarUrl";
import { getPointsBalance } from "../../services/shopService";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [points, setPoints] = useState(0);
  const currentUser = JSON.parse(localStorage.getItem("user") || sessionStorage.getItem("user") || "{}");

  useEffect(() => {
    let active = true;
    getUnreadCount().then((res) => active && setUnread(res?.data?.count ?? res?.count ?? 0)).catch(() => active && setUnread(0));
    return () => { active = false; };
  }, [location.pathname]);

  useEffect(() => {
    const socket = getChatSocket();
    if (!socket) return undefined;
    const increment = () => getUnreadCount().then((res) => setUnread(res?.data?.count ?? res?.count ?? 0)).catch(() => {});
    const readAll = () => setUnread(0);
    const refresh = () => { increment(); getPointsBalance().then((res) => setPoints(res.data.points || 0)).catch(() => {}); };
    const updatePoints = (payload) => Number.isFinite(payload?.points) ? setPoints(payload.points) : getPointsBalance().then((res) => setPoints(res.data.points || 0)).catch(() => {});
    socket.on("notification:new", increment);
    socket.on("notification:read-all", readAll);
    socket.on("notification:read", increment);
    socket.on("points:updated", updatePoints);
    socket.on("connect", refresh);
    refresh();
    return () => { socket.off("notification:new", increment); socket.off("notification:read-all", readAll); socket.off("notification:read", increment); socket.off("points:updated", updatePoints); socket.off("connect", refresh); };
  }, []);

  useEffect(() => { getChatSocket(); }, []);

  const handleLogout = () => {
    disconnectChatSocket();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const links = [
    { to: "/main", label: "Discover", icon: Compass },
    { to: "/search", label: "Movies", icon: Film },
    { to: "/community", label: "Communities", icon: MessageCircle },
    { to: "/watchlist", label: "Watchlist", icon: Bookmark },
    { to: "/friends", label: "Friends", icon: Users },
    { to: "/match", label: "CinePal Match", icon: Sparkles },
    { to: "/chat", label: "Messages", icon: MessageCircle },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[.07] bg-[#09090d]/85 backdrop-blur-xl">
      <nav className="cp-shell flex h-[72px] items-center justify-between gap-5">
        <Link to="/main" className="flex shrink-0 items-center gap-2.5 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200"><Clapperboard size={19} /></span>
          <span className="font-[Manrope] text-lg font-extrabold tracking-[-.05em]">cine<span className="text-violet-300">pal</span></span>
        </Link>

        <div className="hidden items-center gap-1 rounded-full border border-white/[.07] bg-white/[.025] p-1 md:flex">
          {links.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition ${location.pathname === to ? "bg-white/10 text-white" : "text-[#aaa8b8] hover:bg-white/[.06] hover:text-white"}`}>
              <Icon size={15} strokeWidth={1.8} />{label}
            </Link>
          ))}
          <details className="group relative"><summary className="flex cursor-pointer list-none items-center gap-1 rounded-full px-3 py-2 text-[13px] font-medium text-[#aaa8b8] hover:bg-white/[.06] hover:text-white">More<ChevronDown size={13}/></summary><div className="absolute right-0 top-11 z-50 w-52 rounded-xl border border-white/10 bg-[#15151d] p-1.5 shadow-2xl"><Link to="/recommendations" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs text-[#c6c4d0] hover:bg-white/[.06]"><Film size={15}/>Movie recommendations</Link><Link to="/shop" className="flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs text-[#c6c4d0] hover:bg-white/[.06]"><span className="flex items-center gap-2"><Gift size={15}/>Rewards shop</span><small className="text-violet-200">{points} pts</small></Link></div></details>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <Link aria-label="Search movies" to="/search" className="flex h-10 w-10 items-center justify-center rounded-full text-[#aaa8b8] transition hover:bg-white/[.07] hover:text-white"><Search size={18} /></Link>
          <Link aria-label="Notifications" to="/notifications" className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#aaa8b8] transition hover:bg-white/[.07] hover:text-white">
            <Bell size={18} />{unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-violet-300 px-1 text-[9px] font-bold text-[#17121f] ring-2 ring-[#09090d]">{unread>99?"99+":unread}</span>}
          </Link>
          <Link aria-label="Profile" to="/profile" className="ml-1 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-violet-200/30 bg-violet-300/15 text-sm font-bold text-violet-100 transition hover:bg-violet-300/25">{currentUser?.avatar ? <img src={avatarUrl(currentUser.avatar)} alt="" className="h-full w-full object-cover"/> : currentUser?.name?.charAt(0)?.toUpperCase() || "U"}</Link>
          <button onClick={handleLogout} aria-label="Log out" className="ml-1 flex h-9 w-9 items-center justify-center rounded-full text-[#898797] transition hover:bg-white/[.07] hover:text-white"><LogOut size={17} /></button>
        </div>

        <button className="flex h-10 w-10 items-center justify-center rounded-full text-white sm:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
      </nav>
      {menuOpen && <div className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-white/[.07] bg-[#0e0e14] px-4 py-3 sm:hidden">
        {[...links, { to: "/recommendations", label: "Movie recommendations", icon: Film }, { to: "/shop", label: `Rewards Shop · ${points} pts`, icon: Gift }, { to: "/notifications", label: "Notifications", icon: Bell }, { to: "/profile", label: "Profile", icon: Film }].map(({ to, label, icon: Icon }) => <Link key={to} to={to} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#c6c4d0] hover:bg-white/[.06]"><Icon size={17} />{label}</Link>)}
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#c6c4d0] hover:bg-white/[.06]"><LogOut size={17} />Log out</button>
      </div>}
    </header>
  );
}

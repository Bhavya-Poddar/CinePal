import { useNavigate } from "react-router-dom";
import {
  User,
  LogOut,
  Search,
  Bookmark,
  Users,
} from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="fixed top-0 left-0 z-50 w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between border-b border-white/10 bg-black/30 px-8 py-5 backdrop-blur-xl">
        {/* Logo */}
        <div
          onClick={() => navigate("/main")}
          className="cursor-pointer"
        >
          <h1 className="font-serif text-4xl font-black uppercase tracking-tight text-[#9c3025]">
            CINEPAL
          </h1>
        </div>

        {/* Navigation */}
        <nav className="hidden items-center gap-10 md:flex">
          <button
            onClick={() => navigate("/main")}
            className="font-medium text-white transition hover:text-[#9c3025]"
          >
            Main
          </button>

            <button
        onClick={() => navigate("/community")}
        className="rounded-full p-2 text-white hover:bg-white/10"
        >
        <Users size={22} />
        </button>

          <button
            className="font-medium text-white/70 transition hover:text-[#9c3025]"
          >
            Discover
          </button>

          <button
            className="font-medium text-white/70 transition hover:text-[#9c3025]"
          >
            Matches
          </button>

          <button
            onClick={() => navigate("/watchlist")}
            className="flex items-center gap-2 font-medium text-white/70 transition hover:text-[#9c3025]"
          >
            <Bookmark size={18} />
            Watchlist
          </button>
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/search")} className="rounded-full p-2 text-white transition hover:bg-white/10">
            <Search size={20} />
          </button>

          <button  onClick={() => navigate("/profile")} className="rounded-full p-2 text-white transition hover:bg-white/10">
            <User size={20} />
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl bg-[#9c3025] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#84281e]"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Check, CheckCheck, Film, Heart, MessageCircle, UserCheck, UserPlus, Users, X, Sparkles, Gift } from "lucide-react";
import Navbar from "../components/main/Navbar";
import { dismissNotification, getNotifications, markAllRead, markRead } from "../services/communityService";
import { getChatSocket } from "../services/realtime";
import { avatarUrl } from "../utils/avatarUrl";

const iconMap = { like: Heart, comment: MessageCircle, reply: MessageCircle, follow: UserPlus, friend_request: UserPlus, friend_accepted: UserCheck, message: MessageCircle, community: Film, match: Users, mention: MessageCircle, movie_recommendation: Film, recommendation_liked: Heart, points: Sparkles, shop_purchase: Gift };
const categories = ["all", "social", "messages", "communities", "matches", "recommendations", "rewards"];
const categoryTypes = { social: ["friend_request", "friend_accepted", "follow"], messages: ["message"], communities: ["community", "comment", "reply", "mention"], matches: ["match"], recommendations: ["movie_recommendation", "recommendation_liked"], rewards: ["points", "shop_purchase"] };
function timeAgo(value) { const seconds = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000); if (seconds < 60) return "Just now"; if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`; if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`; if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`; return new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric"}).format(new Date(value)); }

export default function Notifications() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const cursor = useRef(null);
  const [error, setError] = useState("");

  const load = useCallback(async (reset = true) => {
    setLoading(true); setError("");
    try {
      const params = { limit: 30 };
      if (unreadOnly) params.unread = true;
      if (categoryTypes[filter]) params.category = categoryTypes[filter].join(",");
      if (!reset && cursor.current) params.before = cursor.current;
      const { data } = await getNotifications(params);
      setItems((previous) => reset ? data.notifications : [...previous, ...data.notifications]);
      setHasMore(data.hasMore); cursor.current = data.nextBefore;
    } catch (requestError) { setError(requestError.response?.data?.message || "Notifications could not be loaded."); }
    finally { setLoading(false); }
  }, [filter, unreadOnly]);

  useEffect(() => { const timer = setTimeout(() => load(true), 0); return () => clearTimeout(timer); }, [load]);
  useEffect(() => {
    const socket = getChatSocket(); if (!socket) return undefined;
    const receive = (notification) => setItems((previous) => [notification, ...previous.filter((item) => item._id !== notification._id)]);
    const refresh = () => load(true);
    socket.on("notification:new", receive);
    socket.on("connect", refresh);
    if (socket.connected) refresh();
    return () => { socket.off("notification:new", receive); socket.off("connect", refresh); };
  }, [load]);

  const unreadCount = items.filter((item) => !item.read).length;
  async function markOne(id) { try { await markRead(id); setItems((previous) => previous.map((item) => item._id === id ? { ...item, read: true } : item)); } catch { setError("Unable to mark notification as read."); } }
  async function markAll() { try { await markAllRead(); setItems((previous) => previous.map((item) => ({ ...item, read: true }))); } catch { setError("Unable to mark notifications as read."); } }
  async function dismiss(id) { try { await dismissNotification(id); setItems((previous) => previous.filter((item) => item._id !== id)); } catch { setError("Unable to dismiss notification."); } }
  function open(item) { if (!item.read) markOne(item._id); if (item.targetUrl) navigate(item.targetUrl); else if (item.sender?._id) navigate(`/profile/${item.sender._id}`); }

  return <><Navbar/><main className="min-h-screen bg-[#09090d] px-4 pb-14 pt-[96px] text-white sm:px-6"><div className="mx-auto max-w-3xl">
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[.22em] text-violet-200">YOUR CINEPAL ACTIVITY</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Notifications</h1><p className="mt-1 text-sm text-[#858392]">The moments that bring your film circle closer.</p></div>{unreadCount>0&&<button onClick={markAll} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.035] px-3.5 py-2.5 text-xs font-semibold text-[#d2d0dc] transition hover:bg-white/[.08]"><CheckCheck size={15}/>Mark all read</button>}</div>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex gap-1 overflow-x-auto rounded-xl border border-white/[.07] bg-[#111117] p-1">{categories.map((item)=><button key={item} onClick={()=>setFilter(item)} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${filter===item?"bg-white/10 text-white":"text-[#858392] hover:text-white"}`}>{item}</button>)}</div><button onClick={()=>setUnreadOnly(!unreadOnly)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${unreadOnly?"bg-violet-300/15 text-violet-100":"text-[#858392] hover:text-white"}`}>{unreadOnly?"Showing unread":"Unread only"}</button></div>
    {error&&<p role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[.07] p-3 text-sm text-rose-200">{error}</p>}
    <section className="overflow-hidden rounded-2xl border border-white/[.07] bg-[#111117]">
      {loading&&items.length===0?<div className="space-y-3 p-4">{[1,2,3,4].map((key)=><div key={key} className="flex animate-pulse gap-3 rounded-xl p-3"><div className="h-11 w-11 rounded-full bg-white/[.06]"/><div className="flex-1"><div className="h-3 w-3/4 rounded bg-white/[.06]"/><div className="mt-3 h-2 w-1/4 rounded bg-white/[.04]"/></div></div>)}</div>:items.length===0?<div className="px-6 py-20 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-200/10 bg-violet-300/[.06] text-violet-200"><Bell size={24}/></span><h2 className="mt-4 font-semibold">You’re all caught up</h2><p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#858392]">New friend activity, messages, and movie conversations will show up here.</p><Link to="/friends" className="mt-5 inline-flex rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-bold text-[#17121f]">Find your film circle</Link></div>:<div>{items.map((item)=>{const Icon=iconMap[item.type]||Bell;return <article key={item._id} className={`group flex gap-3 border-b border-white/[.05] px-4 py-4 transition last:border-0 sm:px-5 ${item.read?"hover:bg-white/[.02]":"bg-violet-300/[.035] hover:bg-violet-300/[.06]"}`}><button onClick={()=>open(item)} className="flex min-w-0 flex-1 items-start gap-3 text-left"><span className="relative mt-0.5 h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/10 bg-[#1b1a24]">{item.sender?.avatar?<img src={avatarUrl(item.sender.avatar)} alt="" className="h-full w-full object-cover"/>:<span className="flex h-full w-full items-center justify-center text-xs font-bold text-violet-100">{item.sender?.name?.[0]?.toUpperCase()||<Icon size={16}/>}</span>}<i className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#111117] bg-violet-300 text-[#17121f]"><Icon size={10}/></i></span><span className="min-w-0 flex-1"><span className="block text-sm leading-5 text-[#d7d5df]"><strong className="font-semibold text-white">{item.sender?.name||"CinePal"}</strong> {item.message}{item.groupCount>1&&<em className="ml-1 not-italic text-violet-200">+{item.groupCount-1}</em>}</span><span className="mt-1.5 block text-[11px] text-[#777687]">{timeAgo(item.createdAt)}</span></span>{!item.read&&<span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-violet-300"/>}</button><div className="flex shrink-0 items-start gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"><button onClick={()=>markOne(item._id)} aria-label="Mark as read" className="rounded-lg p-2 text-[#777687] hover:bg-white/[.06] hover:text-violet-100"><Check size={14}/></button><button onClick={()=>dismiss(item._id)} aria-label="Dismiss notification" className="rounded-lg p-2 text-[#777687] hover:bg-white/[.06] hover:text-rose-200"><X size={14}/></button></div></article>;})}</div>}
    </section>
    {hasMore&&<div className="mt-5 text-center"><button disabled={loading} onClick={()=>load(false)} className="rounded-xl border border-white/10 px-5 py-2.5 text-xs font-semibold text-[#c6c4d0] hover:bg-white/[.05] disabled:opacity-50">{loading?"Loading…":"Load older notifications"}</button></div>}
  </div></main></>;
}

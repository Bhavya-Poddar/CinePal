import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Users, UserPlus, MessageCircle, Check, X, Clock3, LoaderCircle, Film } from "lucide-react";
import Navbar from "../components/main/Navbar";
import { acceptFriendRequest, cancelFriendRequest, getFriendRequests, getFriends, rejectFriendRequest, removeFriend, searchUsers, sendFriendRequest } from "../services/friendService";
import { startConversation } from "../services/messageService";
import { getChatSocket } from "../services/realtime";
import { avatarUrl } from "../utils/avatarUrl";

function Avatar({ user, size = "h-12 w-12" }) {
  return <span className={`${size} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-violet-400/30 to-indigo-400/20 text-base font-bold text-violet-100`}>
    {user?.avatar ? <img src={avatarUrl(user.avatar)} alt="" className="h-full w-full object-cover" /> : (user?.name?.[0] || "?").toUpperCase()}
    <i className={`absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-[#111117] ${user?.isOnline ? "bg-emerald-400" : "bg-[#666574]"}`} />
  </span>;
}

export default function Friends() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("discover");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [friendRes, inRes, outRes] = await Promise.all([
        getFriends(), getFriendRequests("incoming"), getFriendRequests("outgoing"),
      ]);
      setFriends(friendRes.data);
      setIncoming(inRes.data);
      setOutgoing(outRes.data);
      setError("");
    } catch (err) { setError(err.response?.data?.message || "Could not load your friend list."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { const timer = setTimeout(refresh, 0); return () => clearTimeout(timer); }, [refresh]);

  useEffect(() => {
    const socket = getChatSocket();
    if (!socket) return undefined;
    const updatePresence = (payload) => {
      const apply = (list) => list.map((user) => String(user._id) === String(payload.userId) ? { ...user, isOnline: payload.isOnline, lastSeen: payload.lastSeen } : user);
      setFriends(apply); setResults(apply);
    };
    const onFriendEvent = async () => {
      await refresh();
      if (query.trim().length >= 2) searchUsers(query.trim()).then((response) => setResults(response.data)).catch(() => {});
    };
    socket.on("presence:update", updatePresence);
    socket.on("friend:request", onFriendEvent);
    socket.on("friend:accepted", onFriendEvent);
    socket.on("friend:rejected", onFriendEvent);
    socket.on("friend:request-cancelled", onFriendEvent);
    return () => {
      socket.off("presence:update", updatePresence);
      socket.off("friend:request", onFriendEvent);
      socket.off("friend:accepted", onFriendEvent);
      socket.off("friend:rejected", onFriendEvent);
      socket.off("friend:request-cancelled", onFriendEvent);
    };
  }, [refresh, query]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) { setResults([]); setLoading(false); return; }
      setLoading(true);
      try { const response = await searchUsers(query.trim()); if (active) setResults(response.data); }
      catch (err) { if (active) setError(err.response?.data?.message || "Search is unavailable right now."); }
      finally { if (active) setLoading(false); }
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [query]);

  const run = async (id, action) => {
    setBusyId(id); setError("");
    try {
      await action(); await refresh();
      if (tab === "discover" && query.trim().length >= 2) setResults((await searchUsers(query.trim())).data);
    }
    catch (err) { setError(err.response?.data?.message || "That action could not be completed."); }
    finally { setBusyId(""); }
  };

  const startChat = async (userId) => {
    try { const { data } = await startConversation(userId); navigate(`/chat/${data._id}`); }
    catch (err) { setError(err.response?.data?.message || "Could not start a conversation."); }
  };

  const tabs = [
    ["discover", "Discover", Search], ["friends", "Friends", Users], ["requests", `Requests${incoming.length ? ` · ${incoming.length}` : ""}`, UserPlus],
  ];
  const displayUsers = tab === "discover" ? results : friends;
  const showSearchHint = tab === "discover" && query.trim().length < 2;

  return <div className="cp-page min-h-screen">
    <Navbar />
    <main className="cp-shell pb-16 pt-28 sm:pt-32">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="cp-eyebrow mb-3">Find your movie people</p><h1 className="text-3xl font-extrabold sm:text-5xl">Friends</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#9998a8]">Discover people, grow your circle, and start a private conversation when you’re both friends.</p></div>
        <Link to="/chat" className="inline-flex items-center gap-2 self-start rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/[.08] sm:self-auto"><MessageCircle size={16} />Messages</Link>
      </div>

      <div className="mb-6 flex gap-1 overflow-x-auto rounded-2xl border border-white/[.07] bg-white/[.025] p-1.5">
        {tabs.map(([key, label, Icon]) => <button key={key} onClick={() => setTab(key)} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === key ? "bg-violet-300/15 text-violet-100" : "text-[#9998a8] hover:text-white"}`}><Icon size={16} />{label}</button>)}
      </div>

      {tab === "discover" && <label className="mb-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.035] px-4 transition focus-within:border-violet-300/50"><Search size={18} className="shrink-0 text-[#858392]"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or username" className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-[#777687]"/><span className="hidden text-xs text-[#777687] sm:block">2+ characters</span></label>}

      {error && <div role="status" className="mb-5 rounded-xl border border-rose-300/15 bg-rose-300/[.07] px-4 py-3 text-sm text-rose-200">{error}</div>}

      {tab === "requests" ? <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/[.07] bg-[#111117] p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Incoming</h2><span className="text-xs text-[#858392]">{incoming.length} waiting</span></div>
          {incoming.length ? <div className="space-y-2">{incoming.map((request) => { const person = request.requester; return <article key={request._id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[.06] bg-white/[.025] p-3"><Avatar user={person}/><div className="min-w-0 flex-1"><Link to={`/profile/${person?._id}`} className="block truncate text-sm font-semibold hover:text-violet-200">{person?.name}</Link><p className="text-xs text-[#858392]">@{person?.username || "moviefriend"} · {person?.isOnline ? "Online" : "Offline"}</p></div><button disabled={busyId === request._id} onClick={() => run(request._id, () => acceptFriendRequest(request._id))} className="inline-flex items-center gap-1 rounded-lg bg-violet-300/15 px-3 py-2 text-xs font-semibold text-violet-100 hover:bg-violet-300/25"><Check size={14}/>Accept</button><button disabled={busyId === request._id} onClick={() => run(request._id, () => rejectFriendRequest(request._id))} className="rounded-lg px-3 py-2 text-xs text-[#9998a8] hover:bg-white/[.06] hover:text-white"><X size={14}/></button></article>; })}</div> : <Empty text="No incoming requests."/>}
        </section>
        <section className="rounded-2xl border border-white/[.07] bg-[#111117] p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Sent</h2><span className="text-xs text-[#858392]">{outgoing.length} pending</span></div>
          {outgoing.length ? <div className="space-y-2">{outgoing.map((request) => { const person = request.recipient; return <article key={request._id} className="flex items-center gap-3 rounded-xl border border-white/[.06] bg-white/[.025] p-3"><Avatar user={person}/><div className="min-w-0 flex-1"><Link to={`/profile/${person?._id}`} className="block truncate text-sm font-semibold hover:text-violet-200">{person?.name}</Link><p className="text-xs text-[#858392]">Request pending</p></div><button disabled={busyId === request._id} onClick={() => run(request._id, () => cancelFriendRequest(request._id))} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[#b7b5c1] hover:bg-white/[.06]">Cancel</button></article>; })}</div> : <Empty text="You haven’t sent any requests."/>}
        </section>
      </div> : <section>
        <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">{tab === "discover" ? "People to know" : "Your friends"}</h2>{tab === "friends" && <span className="text-xs text-[#858392]">{friends.length} friends</span>}</div>
        {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[#9998a8]"><LoaderCircle className="animate-spin" size={17}/>Finding your people…</div> : showSearchHint ? <Empty text="Search by someone’s name or @username to find them."/> : displayUsers.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{displayUsers.map((user) => <article key={user._id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/[.07] bg-[#111117] p-4 transition hover:border-violet-300/20">
          <Link to={`/profile/${user._id}`}><Avatar user={user} size="h-14 w-14"/></Link><div className="min-w-0 flex-1"><Link to={`/profile/${user._id}`} className="block truncate text-sm font-bold text-white hover:text-violet-200">{user.name}</Link><p className="truncate text-xs text-[#858392]">@{user.username || "cinepal"}{user.isOnline ? <span className="ml-2 text-emerald-300">· Online</span> : <span className="ml-2">· Offline</span>}</p>{user.mutualFriendsCount > 0 && <p className="mt-1 text-[11px] text-violet-200/75">{user.mutualFriendsCount} mutual {user.mutualFriendsCount === 1 ? "friend" : "friends"}</p>}</div>
          {tab === "discover" ? user.friendship === "friends" ? <><button onClick={() => startChat(user._id)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-300/15 text-violet-100 hover:bg-violet-300/25" aria-label={`Message ${user.name}`}><MessageCircle size={17}/></button><button onClick={() => navigate(`/recommendations?to=${user._id}`)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 text-[#c6c4d0] hover:bg-white/[.05] hover:text-violet-100" aria-label={`Suggest a movie to ${user.name}`}><Film size={16}/></button></> : user.friendship === "incoming" ? <button onClick={() => setTab("requests")} className="rounded-xl border border-white/10 px-3 py-2 text-xs text-[#c0becb]">Respond</button> : user.friendship === "outgoing" ? <span className="flex items-center gap-1 rounded-xl border border-white/[.07] px-2.5 py-2 text-[11px] text-[#9998a8]"><Clock3 size={13}/>Sent</span> : <button disabled={busyId === user._id} onClick={() => run(user._id, () => sendFriendRequest(user._id))} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-300/15 text-violet-100 transition hover:bg-violet-300/25 disabled:opacity-50" aria-label={`Add ${user.name}`}><UserPlus size={17}/></button> : <><button onClick={() => startChat(user._id)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-300/15 text-violet-100 hover:bg-violet-300/25" aria-label={`Message ${user.name}`}><MessageCircle size={17}/></button><button onClick={() => navigate(`/recommendations?to=${user._id}`)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 text-[#c6c4d0] hover:bg-white/[.05] hover:text-violet-100" aria-label={`Suggest a movie to ${user.name}`}><Film size={16}/></button><button onClick={() => run(user._id, () => removeFriend(user._id))} className="rounded-xl px-2.5 py-2 text-xs text-[#858392] hover:bg-white/[.06] hover:text-rose-200">Remove</button></>}
        </article>)}</div> : <Empty text={tab === "friends" ? "Friends you accept will appear here." : query.length >= 2 ? "No people found. Try another search." : "Search to find other movie lovers."}/>} 
      </section>}
    </main>
  </div>;
}

function Empty({ text }) { return <div className="rounded-2xl border border-dashed border-white/[.09] bg-white/[.015] px-5 py-10 text-center text-sm text-[#858392]">{text}</div>; }

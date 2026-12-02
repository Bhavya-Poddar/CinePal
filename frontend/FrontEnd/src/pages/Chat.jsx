import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, CheckCheck, CircleHelp, LoaderCircle, MessageCircle, MoreHorizontal, Paperclip, Pencil, Plus, Reply, Send, Smile, Trash2, Users, X } from "lucide-react";
import Navbar from "../components/main/Navbar";
import { deleteMessage as deleteMessageApi, editMessage, getConversations, getMessages, markConversationRead, sendMessage, toggleReaction } from "../services/messageService";
import { getChatSocket } from "../services/realtime";
import { searchMovies } from "../services/MainServices";
import { avatarUrl } from "../utils/avatarUrl";
import { getAuthItem } from "../utils/authStorage";

const QUICK_REACTIONS = ["❤️", "😂", "😍", "👏", "🔥", "🎬"];
const PAGE_SIZE = 40;

function Avatar({ user, size = "h-11 w-11" }) {
  return <span className={`${size} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-violet-400/30 to-indigo-400/20 text-sm font-bold text-violet-100`}>
    {user?.avatar ? <img src={avatarUrl(user.avatar)} alt="" className="h-full w-full object-cover" /> : (user?.name?.[0] || "?").toUpperCase()}
    <i className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#101016] ${user?.isOnline ? "bg-emerald-400" : "bg-[#686777]"}`} />
  </span>;
}

function timeLabel(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

export default function Chat() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const currentUser = JSON.parse(getAuthItem("user") || "{}");
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [openMenu, setOpenMenu] = useState("");
  const [conversationSearch, setConversationSearch] = useState("");
  const [moviePickerOpen, setMoviePickerOpen] = useState(false);
  const [movieQuery, setMovieQuery] = useState("");
  const [movieResults, setMovieResults] = useState([]);
  const [movieShare, setMovieShare] = useState(null);
  const messageListRef = useRef(null);
  const composeRef = useRef(null);
  const typingTimer = useRef(null);
  const loadedConversation = useRef("");

  const selected = useMemo(() => conversations.find((item) => String(item._id) === String(conversationId)), [conversations, conversationId]);
  const friend = selected?.friend;

  const refreshConversations = useCallback(async () => {
    try { const { data } = await getConversations(); setConversations(data); }
    catch (err) { setError(err.response?.data?.message || "Could not load conversations. Make sure you are online."); }
    finally { setLoadingList(false); }
  }, []);

  useEffect(() => { const timer = setTimeout(refreshConversations, 0); return () => clearTimeout(timer); }, [refreshConversations]);

  const filteredConversations = useMemo(() => {
    const value = conversationSearch.trim().toLowerCase();
    return value ? conversations.filter((item) => `${item.friend?.name || ""} ${item.friend?.username || ""}`.toLowerCase().includes(value)) : conversations;
  }, [conversations, conversationSearch]);

  useEffect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      if (movieQuery.trim().length < 2) { setMovieResults([]); return; }
      try { const movies = await searchMovies(movieQuery); if (live) setMovieResults(movies.slice(0, 8)); }
      catch { if (live) setMovieResults([]); }
    }, 300);
    return () => { live = false; clearTimeout(timer); };
  }, [movieQuery]);

  useEffect(() => {
    if (!conversationId) { loadedConversation.current = ""; return; }
    let active = true;
    loadedConversation.current = conversationId;
    const timer = setTimeout(() => {
      setMessages([]); setLoadingMessages(true); setError("");
      getMessages(conversationId, { limit: PAGE_SIZE }).then(({ data }) => {
      if (!active) return;
      setMessages(data.messages); setHasMore(data.hasMore);
      markConversationRead(conversationId).catch(() => {});
      refreshConversations();
      }).catch((err) => { if (active) setError(err.response?.data?.message || "This conversation is unavailable."); })
        .finally(() => { if (active) setLoadingMessages(false); });
    }, 0);
    return () => { active = false; clearTimeout(timer); };
  }, [conversationId, refreshConversations]);

  useEffect(() => {
    const socket = getChatSocket();
    if (!socket) return undefined;
    const joinConversation = () => { if (conversationId) socket.emit("conversation:join", { conversationId }); };
    if (conversationId && socket.connected) joinConversation();
    const receiveMessage = (message) => {
      const id = String(message.conversation);
      if (id === String(conversationId)) {
        setMessages((current) => current.some((item) => String(item._id) === String(message._id)) ? current : [...current, message]);
        if (String(message.senderId?._id || message.senderId) !== String(currentUser._id)) socket.emit("message:read", { conversationId: id });
      }
      refreshConversations();
    };
    const updateMessage = (message) => setMessages((current) => current.map((item) => String(item._id) === String(message._id) ? message : item));
    const updateRead = (payload) => {
      if (String(payload.conversationId) !== String(conversationId)) return;
      setMessages((current) => current.map((message) => String(message.senderId?._id || message.senderId) === String(currentUser._id) ? { ...message, readBy: [...new Set([...(message.readBy || []).map((id) => String(id?._id || id)), String(payload.userId)])] } : message));
    };
    const updateTyping = (payload) => { if (String(payload.conversationId) === String(conversationId) && String(payload.userId) !== String(currentUser._id)) setTyping(payload.isTyping); };
    const presence = (payload) => setConversations((items) => items.map((item) => item.friend && String(item.friend._id) === String(payload.userId) ? { ...item, friend: { ...item.friend, isOnline: payload.isOnline, lastSeen: payload.lastSeen } } : item));
    const onChanged = () => refreshConversations();
    socket.on("connect", joinConversation);
    socket.on("message:new", receiveMessage);
    socket.on("message:updated", updateMessage);
    socket.on("message:read", updateRead);
    socket.on("typing:update", updateTyping);
    socket.on("presence:update", presence);
    socket.on("conversation:changed", onChanged);
    return () => {
      socket.emit("conversation:leave", { conversationId });
      socket.off("connect", joinConversation);
      socket.off("message:new", receiveMessage);
      socket.off("message:updated", updateMessage);
      socket.off("message:read", updateRead);
      socket.off("typing:update", updateTyping);
      socket.off("presence:update", presence);
      socket.off("conversation:changed", onChanged);
    };
  }, [conversationId, currentUser._id, refreshConversations]);

  useEffect(() => {
    if (messageListRef.current && !loadingMessages) messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
  }, [loadingMessages, conversationId]);

  const changeText = (value) => {
    setText(value);
    if (!conversationId) return;
    const socket = getChatSocket();
    socket?.emit("typing:start", { conversationId });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket?.emit("typing:stop", { conversationId }), 1100);
  };

  const submit = async (event) => {
    event.preventDefault();
    if ((!text.trim() && !movieShare) || !conversationId || sending) return;
    const content = text;
    const payload = { conversationId, content, replyTo: replyTo?._id, movieData: movieShare ? { movieId: String(movieShare.id), title: movieShare.title, poster: movieShare.poster_path || "", releaseDate: movieShare.release_date || "" } : undefined };
    setSending(true); setError("");
    try {
      if (editing) {
        const { data } = await editMessage(conversationId, editing._id, content);
        setMessages((items) => items.map((item) => String(item._id) === String(data._id) ? data : item));
        setEditing(null);
      } else {
        const socket = getChatSocket();
        if (socket?.connected) {
          await new Promise((resolve, reject) => {
            socket.timeout(8000).emit("message:send", payload, (err, response) => err || response?.error ? reject(new Error(response?.error || "Message timed out")) : resolve(response));
          });
        } else {
          const { data } = await sendMessage(conversationId, payload);
          setMessages((items) => items.some((item) => String(item._id) === String(data._id)) ? items : [...items, data]);
        }
        setReplyTo(null);
      }
      setText("");
      setMovieShare(null);
      getChatSocket()?.emit("typing:stop", { conversationId });
      refreshConversations();
    } catch (err) { setError(err.message || err.response?.data?.message || "Message could not be sent."); }
    finally { setSending(false); composeRef.current?.focus(); }
  };

  const loadOlder = async () => {
    if (!hasMore || !messages.length || !conversationId) return;
    const before = messages[0]._id;
    const oldHeight = messageListRef.current?.scrollHeight || 0;
    setLoadingMessages(true);
    try {
      const { data } = await getMessages(conversationId, { limit: PAGE_SIZE, before });
      setMessages((items) => [...data.messages, ...items]); setHasMore(data.hasMore);
      requestAnimationFrame(() => { if (messageListRef.current) messageListRef.current.scrollTop = messageListRef.current.scrollHeight - oldHeight; });
    } catch (err) { setError(err.response?.data?.message || "Could not load older messages."); }
    finally { setLoadingMessages(false); }
  };

  const doReaction = async (messageId, emoji) => {
    try { const { data } = await toggleReaction(conversationId, messageId, emoji); setMessages((items) => items.map((item) => String(item._id) === String(messageId) ? data : item)); }
    catch (err) { setError(err.response?.data?.message || "Could not add reaction."); }
    setOpenMenu("");
  };

  const doDelete = async (message) => {
    if (!window.confirm("Delete this message for everyone?")) return;
    try { const { data } = await deleteMessageApi(conversationId, message._id); setMessages((items) => items.map((item) => String(item._id) === String(data._id) ? data : item)); }
    catch (err) { setError(err.response?.data?.message || "Could not delete message."); }
    setOpenMenu("");
  };

  const beginEdit = (message) => { setEditing(message); setReplyTo(null); setText(message.content); setOpenMenu(""); composeRef.current?.focus(); };
  const beginReply = (message) => { setReplyTo(message); setEditing(null); setOpenMenu(""); composeRef.current?.focus(); };

  return <div className="cp-page min-h-screen">
    <Navbar />
    <main className="cp-shell pb-5 pt-24 sm:pt-28">
      <div className="mb-5 flex items-center justify-between">
        <div><p className="cp-eyebrow mb-1">Your private cinema club</p><h1 className="text-2xl font-extrabold sm:text-3xl">Messages</h1></div>
        <Link to="/friends" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.035] px-3.5 py-2.5 text-xs font-semibold text-[#d4d2dd] hover:bg-white/[.07] sm:text-sm"><Users size={16}/>Find friends</Link>
      </div>

      {error && <div role="status" className="mb-3 rounded-xl border border-rose-300/15 bg-rose-300/[.07] px-4 py-3 text-sm text-rose-200">{error}<button onClick={() => setError("")} className="float-right"><X size={16}/></button></div>}

      <div className="grid h-[calc(100dvh-190px)] min-h-[520px] overflow-hidden rounded-[22px] border border-white/[.08] bg-[#101016] shadow-2xl shadow-black/20 lg:grid-cols-[330px_minmax(0,1fr)]">
        <aside className={`${conversationId ? "hidden lg:flex" : "flex"} min-h-0 flex-col border-r border-white/[.07]`}>
          <div className="border-b border-white/[.07] px-4 py-4"><p className="text-sm font-bold">Your conversations</p><p className="mt-1 text-xs text-[#777687]">Private chats with your friends</p><label className="mt-3 flex items-center gap-2 rounded-xl border border-white/[.07] bg-white/[.025] px-3"><MessageCircle size={14} className="text-[#777687]"/><input value={conversationSearch} onChange={(event)=>setConversationSearch(event.target.value)} placeholder="Search conversations" className="w-full bg-transparent py-2.5 text-xs outline-none placeholder:text-[#777687]"/></label></div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {loadingList ? <div className="flex items-center gap-2 px-4 py-8 text-sm text-[#858392]"><LoaderCircle size={16} className="animate-spin"/>Loading chats…</div> : filteredConversations.length ? filteredConversations.map((conversation) => {
              const person = conversation.friend;
              return <button key={conversation._id} onClick={() => navigate(`/chat/${conversation._id}`)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${String(conversationId) === String(conversation._id) ? "bg-violet-300/[.1]" : "hover:bg-white/[.04]"}`}>
                <Avatar user={person}/><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><b className="truncate text-sm text-white">{person?.name || "CinePal friend"}</b><small className="shrink-0 text-[10px] text-[#777687]">{timeLabel(conversation.latestMessage?.createdAt)}</small></span><span className="mt-1 flex items-center justify-between gap-2"><small className="truncate text-xs text-[#898796]">{conversation.latestMessage?.sender && String(conversation.latestMessage.sender._id || conversation.latestMessage.sender) === String(currentUser._id) ? "You: " : ""}{conversation.latestMessage?.text || "Start your conversation"}</small>{conversation.unreadCount > 0 && <i className="flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-300 px-1 text-[10px] font-bold text-[#15121f]">{conversation.unreadCount}</i>}</span></span>
              </button>;
            }) : <div className="px-4 py-12 text-center"><div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/[.05] text-[#9998a8]"><MessageCircle size={19}/></div><p className="mt-4 text-sm font-semibold text-white">No conversations yet</p><p className="mt-1 text-xs leading-5 text-[#858392]">Add friends to start a private chat.</p><Link to="/friends" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-200"><Plus size={14}/>Discover friends</Link></div>}
          </div>
        </aside>

        <section className={`${conversationId ? "flex" : "hidden lg:flex"} min-h-0 flex-col`}>
          {selected ? <>
            <header className="flex items-center gap-3 border-b border-white/[.07] px-4 py-3.5 sm:px-6">
              <button onClick={() => navigate("/chat")} className="-ml-1 flex h-9 w-9 items-center justify-center rounded-full text-[#b6b4c2] hover:bg-white/[.06] lg:hidden" aria-label="Back to conversations"><ArrowLeft size={18}/></button>
              <Link to={`/profile/${friend?._id}`}><Avatar user={friend} size="h-10 w-10"/></Link>
              <div className="min-w-0 flex-1"><Link to={`/profile/${friend?._id}`} className="block truncate text-sm font-bold hover:text-violet-200">{friend?.name}</Link><p className="mt-0.5 text-xs text-[#858392]">{typing ? <span className="text-violet-200">Typing…</span> : friend?.isOnline ? <span className="text-emerald-300">Online</span> : friend?.lastSeen ? `Last seen ${timeLabel(friend.lastSeen)}` : "Offline"}</p></div>
              <Link to="/friends" aria-label="Friends" className="flex h-9 w-9 items-center justify-center rounded-full text-[#9998a8] hover:bg-white/[.06]"><Users size={17}/></Link>
            </header>

            <div ref={messageListRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
              {hasMore && <div className="mb-5 text-center"><button onClick={loadOlder} disabled={loadingMessages} className="rounded-full border border-white/[.08] px-3.5 py-2 text-xs text-[#a5a3b1] hover:bg-white/[.04]">{loadingMessages ? "Loading…" : "Load older messages"}</button></div>}
              {loadingMessages && messages.length === 0 ? <div className="flex h-full items-center justify-center text-sm text-[#858392]"><LoaderCircle className="mr-2 animate-spin" size={17}/>Loading your conversation…</div> : messages.length ? <div className="space-y-3">{messages.map((message) => {
                const own = String(message.senderId?._id || message.senderId) === String(currentUser._id);
                const deleted = Boolean(message.deletedAt);
                const seen = own && (message.readBy || []).some((id) => String(id?._id || id) === String(friend?._id));
                return <div key={message._id} className={`group flex ${own ? "justify-end" : "justify-start"}`}>
                  <div className={`relative max-w-[88%] sm:max-w-[76%] ${own ? "items-end" : "items-start"}`}>
                    {message.replyTo && <div className={`mb-1 max-w-full truncate border-l-2 border-violet-300/50 px-2 text-[11px] text-[#858392] ${own ? "text-right" : ""}`}>{message.replyTo.senderId?.name || "Reply"}: {message.replyTo.deletedAt ? "Message deleted" : message.replyTo.content}</div>}
                    <div className={`rounded-2xl px-3.5 py-2.5 ${own ? "rounded-br-md bg-[#6652ac] text-white" : "rounded-bl-md border border-white/[.06] bg-[#1a1a23] text-[#efedf5]"}`}>
                      {message.movieData?.title && !deleted && <div className="mb-2 flex w-52 overflow-hidden rounded-lg border border-white/10 bg-black/15">{message.movieData.poster ? <img src={`https://image.tmdb.org/t/p/w185${message.movieData.poster}`} alt="" className="h-20 w-14 bg-white/[.04] object-cover"/> : <span className="h-20 w-14 bg-white/[.04]"/>}<div className="flex min-w-0 flex-col justify-center px-3"><span className="text-[9px] uppercase tracking-wider text-violet-200">Movie recommendation</span><b className="mt-1 line-clamp-2 text-xs">{message.movieData.title}</b><span className="mt-1 text-[10px] text-white/55">{message.movieData.releaseDate?.slice(0,4)}</span></div></div>}
                      {(!message.movieData?.title || message.content !== `Recommended ${message.movieData?.title}`) && <p className={`whitespace-pre-wrap break-words text-[13px] leading-5 ${deleted ? "italic text-white/55" : ""}`}>{message.content}</p>}
                      <div className={`mt-1.5 flex items-center gap-1.5 text-[10px] ${own ? "justify-end text-white/60" : "text-[#777687]"}`}><span>{timeLabel(message.createdAt)}</span>{message.editedAt && !deleted && <span>· edited</span>}{own && (seen ? <CheckCheck size={13} className="text-violet-200"/> : <Check size={12}/>)}</div>
                    </div>
                    {message.reactions?.length > 0 && <div className={`mt-1 flex flex-wrap gap-1 ${own ? "justify-end" : ""}`}>{message.reactions.map((reaction, index) => <button key={`${reaction.user?._id || reaction.user}-${index}`} onClick={() => doReaction(message._id, reaction.emoji)} className={`rounded-full border px-2 py-0.5 text-xs ${String(reaction.user?._id || reaction.user) === String(currentUser._id) ? "border-violet-300/30 bg-violet-300/10" : "border-white/10 bg-[#171720]"}`} title={reaction.user?.name}>{reaction.emoji}</button>)}</div>}
                    {!deleted && <div className={`absolute top-0 z-10 hidden -translate-y-1/2 gap-0.5 rounded-full border border-white/10 bg-[#1b1b24] p-1 shadow-lg group-hover:flex group-focus-within:flex ${own ? "-left-[128px]" : "-right-[128px]"}`}>
                      <button onClick={() => beginReply(message)} className="rounded-full p-1.5 text-[#b5b3c1] hover:bg-white/10 hover:text-white" title="Reply"><Reply size={14}/></button>
                      <button onClick={() => setOpenMenu(openMenu === message._id ? "" : message._id)} className="rounded-full p-1.5 text-[#b5b3c1] hover:bg-white/10 hover:text-white" title="React"><Smile size={14}/></button>
                      {own && <button onClick={() => setOpenMenu(openMenu === `${message._id}-more` ? "" : `${message._id}-more`)} className="rounded-full p-1.5 text-[#b5b3c1] hover:bg-white/10 hover:text-white" title="More"><MoreHorizontal size={14}/></button>}
                    </div>}
                    {openMenu === message._id && <div className={`absolute top-0 z-20 flex -translate-y-[120%] gap-1 rounded-full border border-white/10 bg-[#1b1b24] p-1.5 shadow-xl ${own ? "right-0" : "left-0"}`}>{QUICK_REACTIONS.map((emoji) => <button key={emoji} onClick={() => doReaction(message._id, emoji)} className="rounded-full p-1.5 text-base transition hover:bg-white/10">{emoji}</button>)}</div>}
                    {openMenu === `${message._id}-more` && <div className={`absolute top-0 z-20 flex -translate-y-[110%] gap-1 rounded-xl border border-white/10 bg-[#1b1b24] p-1 shadow-xl ${own ? "right-0" : "left-0"}`}><button onClick={() => beginEdit(message)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#d8d6e0] hover:bg-white/[.07]"><Pencil size={13}/>Edit</button><button onClick={() => doDelete(message)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-200 hover:bg-rose-300/10"><Trash2 size={13}/>Delete</button></div>}
                  </div>
                </div>;
              })}</div> : <div className="flex h-full flex-col items-center justify-center text-center"><div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-300/10 text-violet-200"><MessageCircle size={24}/></div><p className="mt-4 font-semibold">The first message is yours.</p><p className="mt-1 text-sm text-[#858392]">Say hello or share a film you love.</p></div>}
            </div>

            <div className="border-t border-white/[.07] p-3 sm:px-5 sm:py-4">
              {(replyTo || editing) && <div className="mb-2 flex items-center gap-2 rounded-xl border-l-2 border-violet-300 bg-white/[.035] px-3 py-2"><div className="min-w-0 flex-1"><p className="text-[10px] font-semibold uppercase tracking-wider text-violet-200">{editing ? "Editing message" : `Reply to ${replyTo.senderId?.name || "message"}`}</p><p className="truncate text-xs text-[#a5a3b1]">{editing ? editing.content : replyTo.content}</p></div><button onClick={() => { setReplyTo(null); setEditing(null); setText(""); }} className="text-[#858392] hover:text-white"><X size={16}/></button></div>}
              {movieShare && <div className="mb-2 flex items-center gap-3 rounded-xl border border-violet-300/15 bg-violet-300/[.04] p-2">{movieShare.poster_path ? <img src={`https://image.tmdb.org/t/p/w185${movieShare.poster_path}`} alt="" className="h-12 w-9 rounded object-cover"/> : <span className="h-12 w-9 rounded bg-white/[.05]"/>}<div className="min-w-0 flex-1"><p className="text-[9px] uppercase tracking-wider text-violet-200">Movie attached</p><p className="truncate text-xs font-semibold">{movieShare.title}</p></div><button onClick={()=>setMovieShare(null)} className="text-[#858392] hover:text-white"><X size={15}/></button></div>}
              <form onSubmit={submit} className="flex items-end gap-2 rounded-2xl border border-white/[.08] bg-[#17171f] p-2 focus-within:border-violet-300/25">
                <button type="button" onClick={() => setMoviePickerOpen(true)} className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#898796] hover:bg-white/[.06] hover:text-violet-200 sm:flex" title="Share a movie"><Paperclip size={17}/></button>
                <textarea ref={composeRef} value={text} maxLength={2000} rows={1} onChange={(event) => changeText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(event); } }} placeholder={editing ? "Update your message…" : "Write a message…"} className="max-h-28 min-h-9 flex-1 resize-y bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-[#777687]" />
                <span className="hidden self-center pr-1 text-[10px] text-[#686777] sm:block">{text.length}/2000</span>
                <button disabled={(!text.trim() && !movieShare) || sending} type="submit" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-300 text-[#17121f] transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-40" aria-label={editing ? "Save message" : "Send message"}>{sending ? <LoaderCircle size={16} className="animate-spin"/> : editing ? <Check size={17}/> : <Send size={16}/>}</button>
              </form>
              <p className="mt-2 hidden text-center text-[10px] text-[#686777] sm:block"><CircleHelp size={11} className="mr-1 inline"/>Enter to send · Shift + Enter for a new line</p>
            </div>
          </> : conversationId ? <div className="flex flex-1 flex-col items-center justify-center px-6 text-center"><LoaderCircle className="animate-spin text-violet-200"/><p className="mt-3 text-sm text-[#9998a8]">Opening conversation…</p><button onClick={() => navigate("/chat")} className="mt-4 text-xs text-violet-200">Back to messages</button></div> : <div className="hidden flex-1 flex-col items-center justify-center text-center lg:flex"><div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[.08] bg-white/[.035] text-violet-200"><MessageCircle size={26}/></div><h2 className="mt-5 text-lg font-bold">A good film starts a conversation.</h2><p className="mt-2 max-w-sm text-sm leading-6 text-[#858392]">Choose a friend from your inbox, or find someone who shares your taste.</p><Link to="/friends" className="mt-5 rounded-xl bg-violet-300/15 px-4 py-2.5 text-sm font-semibold text-violet-100 hover:bg-violet-300/25">Find friends</Link></div>}
        </section>
      </div>
    </main>
    {moviePickerOpen && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"><div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111117] p-5 shadow-2xl"><div className="mb-4 flex items-center justify-between"><div><p className="cp-eyebrow">Share a title</p><h2 className="mt-1 text-lg font-bold">Pick a movie</h2></div><button onClick={()=>{setMoviePickerOpen(false);setMovieQuery("");}} className="rounded-full p-2 text-[#9998a8] hover:bg-white/[.06]"><X size={18}/></button></div><input autoFocus value={movieQuery} onChange={(event)=>setMovieQuery(event.target.value)} placeholder="Search movies on TMDB" className="w-full rounded-xl border border-white/10 bg-white/[.035] px-4 py-3 text-sm outline-none focus:border-violet-300/40"/><div className="mt-3 max-h-[52vh] space-y-2 overflow-y-auto">{movieResults.map((movie)=><button key={movie.id} onClick={()=>{setMovieShare(movie);setMoviePickerOpen(false);setMovieQuery("");setMovieResults([]);}} className="flex w-full items-center gap-3 rounded-xl border border-white/[.05] bg-white/[.025] p-2.5 text-left hover:bg-white/[.06]">{movie.poster_path ? <img src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} alt="" className="h-14 w-10 rounded object-cover"/> : <span className="h-14 w-10 rounded bg-white/[.04]"/>}<span><b className="block text-sm">{movie.title}</b><small className="text-xs text-[#858392]">{movie.release_date?.slice(0,4) || "Movie"}</small></span></button>)}{movieQuery.length >= 2 && movieResults.length === 0 && <p className="py-6 text-center text-xs text-[#858392]">No TMDB results found.</p>}</div></div></div>}
  </div>;
}


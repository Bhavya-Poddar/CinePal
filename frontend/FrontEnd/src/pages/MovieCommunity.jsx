import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUp, ChevronDown, CircleAlert, Film, Flame, LoaderCircle, MessageCircle, MoreHorizontal, Radio, Send, ShieldAlert, Star, ThumbsUp, Users, X } from "lucide-react";
import Navbar from "../components/main/Navbar";
import { getMovieDetails } from "../services/MainServices";
import { addCommunityComment, createCommunityPost, deleteCommunityComment, deleteCommunityPost, editCommunityComment, editCommunityPost, ensureMovieCommunity, getCommunity, getCommunityChat, getCommunityPosts, joinCommunity, leaveCommunity, likeCommunityComment, likeCommunityPost, reactCommunityMessage } from "../services/movieCommunityService";
import { getChatSocket } from "../services/realtime";
import { avatarUrl } from "../utils/avatarUrl";
import { getAuthItem } from "../utils/authStorage";

const POSTER = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";
const POST_TYPES = [["discussion", "Discussion"], ["question", "Question"], ["theory", "Theory"], ["review", "Review"], ["scene", "Favorite scene"]];
const EMOJIS = ["❤️", "😂", "😍", "👏", "🔥", "🎬"];

function Avatar({ user, size = "h-9 w-9" }) {
  return <span className={`${size} inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-violet-400/25 to-indigo-400/25 text-xs font-bold text-violet-100`}>{user?.avatar ? <img src={avatarUrl(user.avatar)} alt="" className="h-full w-full object-cover"/> : (user?.name?.[0] || "?").toUpperCase()}</span>;
}
function dateLabel(value) { return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value)); }
function Spoiler({ children, label = "Spoiler content hidden" }) {
  const [revealed, setRevealed] = useState(false);
  return <div className={`relative ${!revealed ? "overflow-hidden rounded-lg" : ""}`}>
    <div className={!revealed ? "select-none blur-md" : ""}>{children}</div>
    {!revealed && <button onClick={() => setRevealed(true)} className="absolute inset-0 flex items-center justify-center gap-2 rounded-lg bg-[#111117]/70 text-xs font-semibold text-violet-100 backdrop-blur-sm"><ShieldAlert size={14}/>{label} · Reveal</button>}
  </div>;
}

function DiscussionCard({ post, currentUser, isMember, onLike, onEdit, onDelete, onAddComment, onEditComment, onDeleteComment, onLikeComment }) {
  const [spoilerVisible, setSpoilerVisible] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentSpoiler, setCommentSpoiler] = useState(false);
  const [replyParent, setReplyParent] = useState(null);
  const [editComment, setEditComment] = useState(null);
  const [menu, setMenu] = useState(false);
  const liked = post.likes?.some((id) => String(id?._id || id) === String(currentUser._id));
  const topComments = post.comments?.filter((comment) => !comment.parentComment) || [];
  const repliesFor = (id) => post.comments?.filter((comment) => String(comment.parentComment) === String(id)) || [];
  const own = String(post.user?._id || post.user) === String(currentUser._id);

  const submitComment = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    if (editComment) { await onEditComment(post._id, editComment._id, { text: commentText, isSpoiler: commentSpoiler }); setEditComment(null); }
    else await onAddComment(post._id, { text: commentText, isSpoiler: commentSpoiler, parentComment: replyParent?._id || null });
    setCommentText(""); setCommentSpoiler(false); setReplyParent(null);
  };

  return <article className="rounded-2xl border border-white/[.07] bg-[#111117] p-4 sm:p-5">
    <div className="flex items-start gap-3"><Avatar user={post.user}/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><Link to={`/profile/${post.user?._id}`} className="text-sm font-semibold hover:text-violet-200">{post.user?.name || "Movie fan"}</Link><span className="rounded-full bg-violet-300/[.1] px-2 py-0.5 text-[10px] font-semibold capitalize text-violet-200">{post.postType}</span><span className="text-[11px] text-[#777687]">{dateLabel(post.createdAt)}</span>{post.isSpoiler && <span className="flex items-center gap-1 text-[10px] text-amber-200"><ShieldAlert size={12}/>Spoilers</span>}</div>
      <div className="relative mt-3">{post.isSpoiler && !spoilerVisible ? <div className="relative overflow-hidden rounded-lg"><p className="select-none whitespace-pre-wrap text-sm leading-6 text-[#d6d4de] blur-md">{post.text}</p><button onClick={() => setSpoilerVisible(true)} className="absolute inset-0 flex items-center justify-center gap-2 rounded-lg bg-[#111117]/75 text-xs font-semibold text-amber-100 backdrop-blur-sm"><ShieldAlert size={14}/>Spoiler · Reveal</button></div> : <p className="whitespace-pre-wrap text-sm leading-6 text-[#d6d4de]">{post.text}</p>}</div>
      {post.rating && <div className="mt-3 flex items-center gap-1 text-amber-200"><Star size={14} fill="currentColor"/><span className="text-xs font-semibold">{post.rating}/10</span></div>}
      <div className="mt-4 flex items-center gap-4 border-t border-white/[.06] pt-3">
        <button disabled={!isMember} onClick={() => onLike(post._id)} className={`inline-flex items-center gap-1.5 text-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${liked ? "text-violet-200" : "text-[#9998a8] hover:text-violet-200"}`}><ThumbsUp size={15} fill={liked ? "currentColor" : "none"}/>{post.likes?.length || 0}</button>
        <button onClick={() => { setCommentsOpen(!commentsOpen); setReplyParent(null); }} className="inline-flex items-center gap-1.5 text-xs text-[#9998a8] hover:text-white"><MessageCircle size={15}/>{post.comments?.length || 0}</button>
        {own && <div className="relative ml-auto"><button onClick={() => setMenu(!menu)} className="rounded-full p-1.5 text-[#858392] hover:bg-white/[.06] hover:text-white"><MoreHorizontal size={17}/></button>{menu && <div className="absolute right-0 top-8 z-10 min-w-28 rounded-xl border border-white/10 bg-[#1b1b24] p-1 shadow-xl"><button onClick={() => { onEdit(post); setMenu(false); }} className="block w-full rounded-lg px-3 py-2 text-left text-xs text-[#dddbe5] hover:bg-white/[.06]">Edit post</button><button onClick={() => { onDelete(post._id); setMenu(false); }} className="block w-full rounded-lg px-3 py-2 text-left text-xs text-rose-200 hover:bg-rose-300/10">Delete</button></div>}</div>}
      </div>
      {commentsOpen && <div className="mt-4 space-y-3 border-t border-white/[.06] pt-4">
        {topComments.map((comment) => <div key={comment._id} className="flex gap-2.5"><Avatar user={comment.user} size="h-7 w-7"/><div className="min-w-0 flex-1"><div className="rounded-xl bg-white/[.035] px-3 py-2"><Link to={`/profile/${comment.user?._id}`} className="text-xs font-semibold hover:text-violet-200">{comment.user?.name || "Movie fan"}</Link>{comment.isSpoiler ? <div className="mt-1"><Spoiler label="Comment spoiler"><p className="whitespace-pre-wrap text-xs leading-5 text-[#c9c7d1]">{comment.text}</p></Spoiler></div> : <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-[#c9c7d1]">{comment.text}</p>}</div>
          <div className="mt-1 flex items-center gap-3 px-2"><button disabled={!isMember} onClick={() => onLikeComment(post._id, comment._id)} className="text-[10px] text-[#858392] hover:text-violet-200 disabled:opacity-40">♥ {comment.likes?.length || 0}</button><button disabled={!isMember} onClick={() => { setReplyParent(comment); setEditComment(null); }} className="text-[10px] text-[#858392] hover:text-violet-200 disabled:opacity-40">Reply</button>{String(comment.user?._id) === String(currentUser._id) && <><button onClick={() => { setEditComment(comment); setCommentText(comment.text); setCommentSpoiler(comment.isSpoiler); }} className="text-[10px] text-[#858392] hover:text-white">Edit</button><button onClick={() => onDeleteComment(post._id, comment._id)} className="text-[10px] text-[#858392] hover:text-rose-200">Delete</button></>}</div>
          {repliesFor(comment._id).map((reply) => <div key={reply._id} className="mt-2 ml-3 flex gap-2 border-l border-violet-300/20 pl-3"><Avatar user={reply.user} size="h-6 w-6"/><div className="min-w-0 flex-1 rounded-xl bg-white/[.025] px-3 py-2"><Link to={`/profile/${reply.user?._id}`} className="text-[11px] font-semibold hover:text-violet-200">{reply.user?.name || "Movie fan"}</Link>{reply.isSpoiler ? <div className="mt-1"><Spoiler label="Reply spoiler"><p className="whitespace-pre-wrap text-xs text-[#c9c7d1]">{reply.text}</p></Spoiler></div> : <p className="mt-1 whitespace-pre-wrap text-xs text-[#c9c7d1]">{reply.text}</p>}<div className="mt-1 flex items-center gap-3"><button disabled={!isMember} onClick={() => onLikeComment(post._id, reply._id)} className="text-[10px] text-[#858392]">♥ {reply.likes?.length || 0}</button>{String(reply.user?._id) === String(currentUser._id) && <><button onClick={() => { setEditComment(reply); setCommentText(reply.text); setCommentSpoiler(reply.isSpoiler); }} className="text-[10px] text-[#858392]">Edit</button><button onClick={() => onDeleteComment(post._id, reply._id)} className="text-[10px] text-[#858392]">Delete</button></>}</div></div></div>)}
        </div></div>)}
        {isMember ? <form onSubmit={submitComment} className="pt-1">{replyParent && <div className="mb-2 flex items-center gap-2 text-[11px] text-violet-200">Replying to {replyParent.user?.name}<button type="button" onClick={() => setReplyParent(null)}><X size={13}/></button></div>}{editComment && <div className="mb-2 flex items-center gap-2 text-[11px] text-violet-200">Editing comment<button type="button" onClick={() => { setEditComment(null); setCommentText(""); }}><X size={13}/></button></div>}<div className="flex gap-2"><input value={commentText} onChange={(event)=>setCommentText(event.target.value)} maxLength={2000} placeholder={replyParent ? "Write a reply…" : "Add a thoughtful comment…"} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[.035] px-3 py-2.5 text-xs outline-none focus:border-violet-300/40"/><button disabled={!commentText.trim()} className="rounded-xl bg-violet-300/15 px-3 text-violet-100 disabled:opacity-40"><ArrowUp size={16}/></button></div><label className="mt-2 flex items-center gap-2 text-[10px] text-[#858392]"><input type="checkbox" checked={commentSpoiler} onChange={(event)=>setCommentSpoiler(event.target.checked)} className="accent-violet-300"/>Contains spoilers</label></form> : <p className="text-xs text-[#858392]">Join the community to join this discussion.</p>}
      </div>}
      </div>
    </div>
  </article>;
}

function MovieChat({ movieId, community, onActivity }) {
  const user = JSON.parse(getAuthItem("user") || "{}");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [onlineCount, setOnlineCount] = useState(community.onlineCount || 0);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const typingTimer = useRef(null);

  useEffect(() => {
    let active = true;
    getCommunityChat(movieId, { limit: 40 }).then(({ data }) => {
      if (active) { setMessages(data.messages); setHasMore(data.hasMore); getChatSocket()?.emit("community:message:read", { movieId }); }
    }).catch((err) => { if (active) setError(err.response?.data?.message || "Unable to load room chat."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [movieId]);

  useEffect(() => {
    const socket = getChatSocket();
    if (!socket) return undefined;
    const join = () => socket.emit("community:join", { movieId }, (response) => { if (response?.error) setError(response.error); else setOnlineCount(response.onlineCount || 0); });
    if (socket.connected) join();
    const onMessage = (message) => {
      setMessages((current) => current.some((entry) => String(entry._id) === String(message._id)) ? current : [...current, message]);
      socket.emit("community:message:read", { movieId });
      onActivity?.();
    };
    const onUpdate = (message) => setMessages((current) => current.map((entry) => String(entry._id) === String(message._id) ? message : entry));
    const onCount = (event) => { if (Number(event.movieId) === Number(movieId)) setOnlineCount(event.count); };
    const onTyping = (event) => { if (Number(event.movieId) !== Number(movieId) || String(event.userId) === String(user._id)) return; setTypingUsers((items) => event.isTyping ? [...new Set([...items, event.userId])] : items.filter((id) => id !== event.userId)); };
    socket.on("connect", join); socket.on("community:message:new", onMessage); socket.on("community:message:updated", onUpdate); socket.on("community:online-count", onCount); socket.on("community:typing:update", onTyping);
    return () => { socket.emit("community:leave", { movieId }); socket.off("connect", join); socket.off("community:message:new", onMessage); socket.off("community:message:updated", onUpdate); socket.off("community:online-count", onCount); socket.off("community:typing:update", onTyping); };
  }, [movieId, onActivity, user._id]);

  useEffect(() => { if (listRef.current && !loading) listRef.current.scrollTop = listRef.current.scrollHeight; }, [loading, movieId]);

  const send = async (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    const socket = getChatSocket();
    if (!socket?.connected) { setError("Connect to CinePal to send messages."); return; }
    const content = draft;
    socket.timeout(8000).emit("community:message:send", { movieId, content, isSpoiler: spoiler }, (timeoutError, response) => {
      if (timeoutError || response?.error) { setError(response?.error || "Message timed out. Try again."); return; }
      setDraft(""); setSpoiler(false); socket.emit("community:typing:stop", { movieId }); onActivity?.();
    });
  };

  const loadOlder = async () => {
    if (!hasMore || !messages.length) return;
    const before = messages[0]._id;
    const oldHeight = listRef.current?.scrollHeight || 0;
    try { const { data } = await getCommunityChat(movieId, { limit: 40, before }); setMessages((items) => [...data.messages, ...items]); setHasMore(data.hasMore); requestAnimationFrame(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight - oldHeight; }); }
    catch (err) { setError(err.response?.data?.message || "Could not load older messages."); }
  };

  const updateDraft = (value) => {
    setDraft(value);
    const socket = getChatSocket();
    socket?.emit("community:typing:start", { movieId });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket?.emit("community:typing:stop", { movieId }), 1000);
  };

  return <div className="grid min-h-[620px] overflow-hidden rounded-2xl border border-white/[.08] bg-[#101016] lg:grid-cols-[minmax(0,1fr)_270px]">
    <section className="flex min-h-[620px] min-w-0 flex-col">
      <header className="flex items-center justify-between border-b border-white/[.07] px-4 py-4"><div><p className="text-sm font-bold">The movie lounge</p><p className="mt-1 text-[11px] text-[#858392]">Members talking live</p></div><span className="flex items-center gap-1.5 rounded-full border border-emerald-300/15 bg-emerald-300/[.06] px-2.5 py-1.5 text-[10px] text-emerald-200"><Radio size={12}/>{onlineCount} online</span></header>
      {error && <p className="mx-4 mt-3 rounded-lg bg-rose-300/[.08] px-3 py-2 text-xs text-rose-200">{error}</p>}
      <div ref={listRef} className="min-h-[390px] flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-6">
        {hasMore && <div className="text-center"><button onClick={loadOlder} className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-[#9998a8] hover:bg-white/[.04]">Load earlier chat</button></div>}
        {loading ? <div className="flex h-full items-center justify-center text-xs text-[#858392]"><LoaderCircle className="mr-2 animate-spin" size={15}/>Loading movie lounge…</div> : messages.map((message) => <ChatMessage key={message._id} message={message} currentUser={user} movieId={movieId}/>)}
        {!loading && messages.length === 0 && <div className="py-16 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-300/[.08] text-violet-200"><MessageCircle size={20}/></div><p className="mt-3 text-sm font-semibold">Start the movie conversation.</p><p className="mt-1 text-xs text-[#858392]">Share a thought, a question, or a scene you love.</p></div>}
      </div>
      <div className="border-t border-white/[.07] px-3 py-3 sm:px-5">
        {typingUsers.length > 0 && <p className="mb-2 text-[10px] text-violet-200">Someone is typing…</p>}
        <form onSubmit={send} className="flex items-end gap-2 rounded-xl border border-white/[.08] bg-[#181820] p-2"><textarea value={draft} maxLength={2000} rows={1} onChange={(event)=>updateDraft(event.target.value)} onKeyDown={(event)=>{ if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(event); } }} placeholder="Message this movie community…" className="max-h-24 min-h-9 flex-1 resize-y bg-transparent px-2 py-2 text-xs text-white outline-none placeholder:text-[#777687]"/><button type="submit" disabled={!draft.trim()} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-300 text-[#17121f] disabled:opacity-40"><Send size={15}/></button></form>
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-[10px] text-[#858392]"><input type="checkbox" checked={spoiler} onChange={(event)=>setSpoiler(event.target.checked)} className="accent-violet-300"/><ShieldAlert size={12}/>Mark message as spoiler</label>
      </div>
    </section>
    <aside className="hidden border-l border-white/[.07] bg-white/[.012] p-5 lg:block"><p className="cp-eyebrow mb-2">Room guidelines</p><h3 className="text-sm font-bold">Keep it thoughtful.</h3><ul className="mt-4 space-y-3 text-xs leading-5 text-[#9998a8]"><li>Mark plot details as spoilers so others can choose when to reveal them.</li><li>Keep the conversation about {community.title} welcoming and on topic.</li><li>Be kind to fellow movie lovers.</li></ul><div className="mt-8 rounded-xl border border-violet-300/10 bg-violet-300/[.04] p-3"><p className="text-[11px] font-semibold text-violet-100">A room for one film</p><p className="mt-1 text-[10px] leading-4 text-[#9998a8]">This live chat is only for members of {community.title} Community.</p></div></aside>
  </div>;
}

function ChatMessage({ message, currentUser, movieId }) {
  const [revealed, setRevealed] = useState(false);
  const own = String(message.sender?._id || message.sender) === String(currentUser._id);
  return <div className="group flex items-start gap-2.5"><Avatar user={message.sender} size="h-8 w-8"/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline gap-x-2"><span className="text-[11px] font-semibold text-[#d7d5df]">{message.sender?.name || "Movie fan"}</span><span className="text-[9px] text-[#696877]">{dateLabel(message.createdAt)}</span>{own && <span className="text-[9px] text-violet-200/60">you</span>}</div><div className="mt-1 max-w-2xl rounded-xl rounded-tl-sm border border-white/[.05] bg-white/[.035] px-3 py-2">{message.isSpoiler && !revealed ? <div className="relative overflow-hidden rounded"><p className="select-none whitespace-pre-wrap text-xs leading-5 text-[#cccbd5] blur-md">{message.content}</p><button onClick={()=>setRevealed(true)} className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/60 text-[10px] font-semibold text-amber-100"><ShieldAlert size={12}/>Spoiler · Reveal</button></div> : <p className="whitespace-pre-wrap break-words text-xs leading-5 text-[#cccbd5]">{message.deletedAt ? "Message deleted" : message.content}</p>}</div>
    <div className="mt-1 flex items-center gap-2">{message.reactions?.map((reaction,index)=><span key={index} className="rounded-full border border-white/10 bg-white/[.03] px-1.5 py-0.5 text-[10px]">{reaction.emoji}</span>)}<div className="flex gap-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">{EMOJIS.map((emoji)=><button key={emoji} onClick={()=>reactCommunityMessage(movieId,message._id,emoji).catch(()=>{})} className="rounded-full p-1 text-[11px] hover:bg-white/[.07]" aria-label={`React ${emoji}`}>{emoji}</button>)}</div></div>
  </div></div>;
}

export default function MovieCommunity() {
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("trending");
  const [tab, setTab] = useState("discussions");
  const [composerOpen, setComposerOpen] = useState(false);
  const [text, setText] = useState("");
  const [postType, setPostType] = useState("discussion");
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [rating, setRating] = useState("");
  const [editingPost, setEditingPost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const cursor = useRef(null);
  const currentUser = JSON.parse(getAuthItem("user") || "{}");

  const loadPosts = useCallback(async (nextSort = sort, append = false) => {
    if (!movieId) return;
    setPostsLoading(true);
    try {
      const params = { sort: nextSort, limit: 20 };
      if (append && cursor.current) params.before = cursor.current;
      const { data } = await getCommunityPosts(movieId, params);
      setPosts((items) => append ? [...items, ...data.posts] : data.posts);
      setHasMore(data.hasMore); cursor.current = data.nextBefore;
    } catch (err) { setError(err.response?.data?.message || "Community discussions could not load."); }
    finally { setPostsLoading(false); }
  }, [movieId, sort]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError("");
      try {
        const details = await getMovieDetails(movieId);
        const { data } = await ensureMovieCommunity(details);
        const { data: status } = await getCommunity(movieId);
        if (active) { setMovie(details); setCommunity(status || data); }
      } catch (err) { if (active) setError(err.response?.data?.message || "Could not load this movie from TMDB."); }
      finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [movieId]);

  useEffect(() => {
    if (!community) return undefined;
    const timer = setTimeout(() => loadPosts(sort, false), 0);
    return () => clearTimeout(timer);
  }, [community, sort, loadPosts]);

  const refreshStatus = useCallback(async () => {
    try { const { data } = await getCommunity(movieId); setCommunity(data); }
    catch { /* the live panel remains usable while stats refresh */ }
  }, [movieId]);

  const changeMembership = async () => {
    setSaving(true); setError("");
    try {
      const { data } = community.isMember ? await leaveCommunity(movieId) : await joinCommunity(movieId);
      if (data?._id) setCommunity(data);
      else setCommunity((current) => ({ ...current, isMember: false, memberCount: Math.max(0, current.memberCount - 1) }));
      if (community.isMember) setTab("discussions");
      await refreshStatus();
    } catch (err) { setError(err.response?.data?.message || "Could not update membership."); }
    finally { setSaving(false); }
  };

  const submitPost = async (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    setSaving(true); setError("");
    try {
      const body = { text, postType, isSpoiler, rating: postType === "review" && rating ? Number(rating) : null };
      if (editingPost) await editCommunityPost(movieId, editingPost._id, body);
      else await createCommunityPost(movieId, body);
      setText(""); setRating(""); setIsSpoiler(false); setPostType("discussion"); setEditingPost(null); setComposerOpen(false);
      await loadPosts(sort, false); await refreshStatus();
    } catch (err) { setError(err.response?.data?.message || "Your post could not be saved."); }
    finally { setSaving(false); }
  };

  const onEditPost = (post) => { setEditingPost(post); setText(post.text); setPostType(post.postType); setIsSpoiler(post.isSpoiler); setRating(post.rating || ""); setComposerOpen(true); window.scrollTo({ top: 390, behavior: "smooth" }); };
  const onDeletePost = async (postId) => { if (!window.confirm("Delete this discussion and its comments?")) return; try { await deleteCommunityPost(movieId, postId); setPosts((items) => items.filter((post) => String(post._id) !== String(postId))); refreshStatus(); } catch (err) { setError(err.response?.data?.message || "Could not delete this discussion."); } };
  const patchPost = (postId, update) => setPosts((items) => items.map((post) => String(post._id) === String(postId) ? { ...post, ...update } : post));
  const onLikePost = async (postId) => { try { const { data } = await likeCommunityPost(movieId, postId); patchPost(postId, { likes: data.likes }); } catch (err) { setError(err.response?.data?.message || "Join this community to react."); } };
  const onAddComment = async (postId, body) => { try { const { data } = await addCommunityComment(movieId, postId, body); patchPost(postId, { comments: [...(posts.find((post) => post._id === postId)?.comments || []), data] }); refreshStatus(); } catch (err) { setError(err.response?.data?.message || "Could not add comment."); } };
  const onEditComment = async (postId, commentId, body) => { try { const { data } = await editCommunityComment(movieId, postId, commentId, body); patchPost(postId, { comments: posts.find((post) => post._id === postId).comments.map((comment) => comment._id === commentId ? data : comment) }); } catch (err) { setError(err.response?.data?.message || "Could not edit comment."); } };
  const onDeleteComment = async (postId, commentId) => { if (!window.confirm("Delete this comment?")) return; try { await deleteCommunityComment(movieId, postId, commentId); patchPost(postId, { comments: posts.find((post) => post._id === postId).comments.filter((comment) => String(comment._id) !== String(commentId) && String(comment.parentComment) !== String(commentId)) }); } catch (err) { setError(err.response?.data?.message || "Could not delete comment."); } };
  const onLikeComment = async (postId, commentId) => { try { const { data } = await likeCommunityComment(movieId, postId, commentId); patchPost(postId, { comments: posts.find((post) => post._id === postId).comments.map((comment) => comment._id === commentId ? { ...comment, likes: data.likes } : comment) }); } catch (err) { setError(err.response?.data?.message || "Could not react to comment."); } };

  const year = movie?.release_date?.slice(0, 4);
  const genres = useMemo(() => movie?.genres?.map((genre) => genre.name) || [], [movie]);

  if (loading) return <div className="cp-page flex min-h-screen items-center justify-center"><LoaderCircle size={22} className="animate-spin text-violet-200"/><span className="ml-3 text-sm text-[#9998a8]">Opening the movie community…</span></div>;
  if (!movie || !community) return <div className="cp-page flex min-h-screen flex-col items-center justify-center px-5 text-center"><CircleAlert className="text-rose-200"/><p className="mt-4 text-white">{error || "Movie community unavailable"}</p><Link to="/community" className="mt-4 text-sm text-violet-200">Back to Explore Communities</Link></div>;

  return <div className="cp-page min-h-screen">
    <Navbar />
    <header className="relative mt-[72px] min-h-[390px] overflow-hidden border-b border-white/[.06] sm:min-h-[460px]">
      {movie.backdrop_path && <img src={`${BACKDROP}${movie.backdrop_path}`} alt="" className="absolute inset-0 h-full w-full object-cover object-center opacity-45"/>}<div className="absolute inset-0 bg-gradient-to-r from-[#09090d] via-[#09090d]/85 to-[#09090d]/25"/><div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-black/15"/>
      <div className="cp-shell relative flex min-h-[390px] items-end gap-5 pb-8 pt-9 sm:min-h-[460px] sm:gap-8 sm:pb-10">{movie.poster_path ? <img src={`${POSTER}${movie.poster_path}`} alt={movie.title} className="hidden aspect-[2/3] w-36 rounded-xl border border-white/15 object-cover shadow-2xl shadow-black/50 sm:block md:w-44"/> : <div className="hidden aspect-[2/3] w-36 rounded-xl border border-white/15 bg-white/[.04] sm:block md:w-44"/>}<div className="max-w-3xl"><Link to="/community" className="mb-5 inline-flex items-center gap-1.5 text-xs text-white/65 hover:text-white"><ArrowLeft size={14}/>Explore communities</Link><p className="cp-eyebrow mb-2">Movie community</p><h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">{movie.title}</h1><div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#c4c2ce]"><span>{year || "Release date TBA"}</span><span>·</span><span className="flex items-center gap-1 text-amber-200"><Star size={13} fill="currentColor"/>{Number(movie.vote_average || 0).toFixed(1)}</span>{genres.map((name)=><span key={name} className="rounded-full border border-white/10 bg-black/20 px-2.5 py-1">{name}</span>)}</div><p className="mt-4 line-clamp-3 max-w-2xl text-sm leading-6 text-white/75">{movie.overview}</p><div className="mt-5 flex flex-wrap items-center gap-3"><button disabled={saving} onClick={changeMembership} className={`rounded-xl px-4 py-3 text-sm font-bold transition disabled:opacity-50 ${community.isMember ? "border border-white/15 bg-white/[.06] text-white hover:bg-white/[.1]" : "bg-violet-300 text-[#17121f] hover:bg-violet-200"}`}>{saving ? "Please wait…" : community.isMember ? "Leave community" : "Join community"}</button><span className="flex items-center gap-1.5 text-xs text-white/75"><Users size={15}/>{community.memberCount} members</span><span className="flex items-center gap-1.5 text-xs text-white/65"><MessageCircle size={14}/>{community.discussionCount} discussions</span>{community.onlineCount > 0 && <span className="flex items-center gap-1.5 text-xs text-emerald-200"><Radio size={13}/>{community.onlineCount} in chat</span>}</div></div></div>
    </header>

    <main className="cp-shell py-7 sm:py-9">
      {error && <div role="status" className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-rose-300/15 bg-rose-300/[.07] px-4 py-3 text-sm text-rose-200"><span>{error}</span><button onClick={()=>setError("")}><X size={16}/></button></div>}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div className="flex gap-1 rounded-xl border border-white/[.07] bg-white/[.025] p-1">{[["discussions",MessageCircle,"Discussions"],["chat",Radio,"Live chat"]].map(([key,Icon,label])=><button key={key} disabled={key === "chat" && !community.isMember} title={key === "chat" && !community.isMember ? "Join to enter the member chat" : ""} onClick={()=>setTab(key)} className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-35 sm:text-sm ${tab===key ? "bg-violet-300/15 text-violet-100" : "text-[#9998a8] hover:text-white"}`}><Icon size={15}/>{label}{key === "chat" && community.unreadChatCount > 0 && <span className="rounded-full bg-violet-300 px-1.5 text-[10px] text-[#17121f]">{community.unreadChatCount}</span>}</button>)}</div><div className="flex items-center gap-2 text-[11px] text-[#858392]"><Users size={14}/>{community.memberCount} fans gathering around this story</div></div>

      {tab === "chat" ? community.isMember ? <MovieChat movieId={movieId} community={community} onActivity={refreshStatus}/> : <div className="rounded-2xl border border-white/[.07] bg-[#111117] p-12 text-center"><Radio className="mx-auto text-violet-200"/><p className="mt-4 font-semibold">Join to enter the movie lounge.</p><button onClick={changeMembership} className="mt-4 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-bold text-[#17121f]">Join {movie.title} Community</button></div> : <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="cp-eyebrow mb-1">The conversation</p><h2 className="text-xl font-bold">Discussions</h2></div><div className="flex gap-1 rounded-xl border border-white/[.07] bg-white/[.025] p-1">{[["trending",Flame,"Trending"],["newest",ChevronDown,"Newest"],["top",Star,"Top"]].map(([key,Icon,label])=><button key={key} onClick={()=>setSort(key)} className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-semibold transition sm:px-3 ${sort===key ? "bg-white/[.08] text-white" : "text-[#858392] hover:text-white"}`}><Icon size={13}/>{label}</button>)}</div></div>
          {community.isMember ? <div className="mb-4 rounded-2xl border border-violet-300/10 bg-violet-300/[.035] p-4"><div className="flex items-center gap-3"><Avatar user={currentUser}/><div className="min-w-0 flex-1"><p className="text-sm font-semibold">Start a conversation</p><p className="mt-0.5 text-xs text-[#858392]">Ask a question, share a theory, or celebrate a favorite scene.</p></div><button onClick={()=>{setEditingPost(null);setText("");setComposerOpen(!composerOpen);}} className="rounded-xl bg-violet-300 px-3 py-2.5 text-xs font-bold text-[#17121f] hover:bg-violet-200"><span className="sm:hidden">Write</span><span className="hidden sm:inline">Create post</span></button></div>
            {composerOpen && <form onSubmit={submitPost} className="mt-4 space-y-3 border-t border-white/[.07] pt-4"><div className="flex flex-wrap gap-2">{POST_TYPES.map(([value,label])=><button type="button" key={value} onClick={()=>setPostType(value)} className={`rounded-full border px-3 py-1.5 text-[11px] transition ${postType===value ? "border-violet-300/25 bg-violet-300/10 text-violet-100" : "border-white/10 text-[#9998a8] hover:text-white"}`}>{label}</button>)}</div><textarea autoFocus value={text} onChange={(event)=>setText(event.target.value)} maxLength={5000} rows={4} placeholder={postType === "question" ? "What have you been wondering about this film?" : postType === "theory" ? "Share your theory…" : postType === "review" ? "What did this film mean to you?" : "Write something thoughtful…"} className="w-full resize-y rounded-xl border border-white/10 bg-[#0b0b10] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-[#777687] focus:border-violet-300/35"/>{postType === "review" && <label className="flex items-center gap-2 text-xs text-[#9998a8]">Your rating <select value={rating} onChange={(event)=>setRating(event.target.value)} className="rounded-lg border border-white/10 bg-[#171720] px-2.5 py-2 text-white"><option value="">Optional</option>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>{i+1}/10</option>)}</select></label>}<div className="flex flex-wrap items-center justify-between gap-3"><label className="flex cursor-pointer items-center gap-2 text-xs text-[#9998a8]"><input type="checkbox" checked={isSpoiler} onChange={(event)=>setIsSpoiler(event.target.checked)} className="accent-violet-300"/><ShieldAlert size={14}/>Contains spoilers</label><div className="flex items-center gap-3"><span className="text-[10px] text-[#686777]">{text.length}/5000</span><button type="button" onClick={()=>{setComposerOpen(false);setEditingPost(null);setText("");}} className="text-xs text-[#9998a8]">Cancel</button><button disabled={!text.trim() || saving} className="rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-bold text-[#17121f] disabled:opacity-40">{saving ? "Saving…" : editingPost ? "Save changes" : "Publish discussion"}</button></div></div></form>}
          </div> : <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl border border-white/[.07] bg-[#111117] p-4"><div><p className="text-sm font-semibold">Join the conversation.</p><p className="mt-1 text-xs text-[#858392]">Members can post, comment, react and join the live chat.</p></div><button onClick={changeMembership} className="shrink-0 rounded-xl bg-violet-300 px-4 py-2.5 text-xs font-bold text-[#17121f]">Join community</button></div>}
          {postsLoading && posts.length===0 ? <div className="flex items-center gap-2 py-12 text-sm text-[#9998a8]"><LoaderCircle size={16} className="animate-spin"/>Loading discussions…</div> : posts.length ? <div className="space-y-3">{posts.map((post)=><DiscussionCard key={post._id} post={post} currentUser={currentUser} isMember={community.isMember} onLike={onLikePost} onEdit={onEditPost} onDelete={onDeletePost} onAddComment={onAddComment} onEditComment={onEditComment} onDeleteComment={onDeleteComment} onLikeComment={onLikeComment}/>)}{hasMore && <div className="pt-3 text-center"><button onClick={()=>loadPosts(sort,true)} disabled={postsLoading} className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-[#c0becb] hover:bg-white/[.05]">{postsLoading ? "Loading…" : "Load earlier discussions"}</button></div>}</div> : <div className="rounded-2xl border border-dashed border-white/10 bg-white/[.015] px-5 py-14 text-center"><Film className="mx-auto text-violet-200/70"/><p className="mt-3 text-sm font-semibold">No discussions yet.</p><p className="mt-1 text-xs text-[#858392]">Start the first conversation about {movie.title}.</p></div>}
        </section>
        <aside className="hidden lg:block"><div className="sticky top-24 space-y-4"><div className="rounded-2xl border border-white/[.07] bg-[#111117] p-4"><p className="cp-eyebrow mb-2">About the film</p><div className="flex gap-3">{movie.poster_path && <img src={`${POSTER}${movie.poster_path}`} alt="" className="h-[96px] w-16 rounded-lg object-cover"/>}<div className="min-w-0"><h3 className="line-clamp-2 text-sm font-bold">{movie.title}</h3><p className="mt-1 text-xs text-[#858392]">{year || ""} · {Number(movie.vote_average || 0).toFixed(1)} ★</p><p className="mt-2 line-clamp-4 text-[11px] leading-5 text-[#9998a8]">{movie.overview}</p></div></div></div><div className="rounded-2xl border border-violet-300/10 bg-violet-300/[.035] p-4"><p className="flex items-center gap-2 text-xs font-bold text-violet-100"><ShieldAlert size={14}/>Spoiler kindness</p><p className="mt-2 text-[11px] leading-5 text-[#aaa8b8]">Mark plot details as spoilers. Members will see a warning and choose when to reveal them.</p></div><div className="rounded-2xl border border-white/[.07] bg-[#111117] p-4"><p className="text-xs font-bold">Community snapshot</p><div className="mt-3 flex items-center justify-between text-xs text-[#9998a8]"><span>Members</span><span className="font-semibold text-white">{community.memberCount}</span></div><div className="mt-2 flex items-center justify-between text-xs text-[#9998a8]"><span>Discussions</span><span className="font-semibold text-white">{community.discussionCount}</span></div><div className="mt-2 flex items-center justify-between text-xs text-[#9998a8]"><span>Online in chat</span><span className="font-semibold text-emerald-200">{community.onlineCount}</span></div></div></div></aside>
      </div>}
    </main>
  </div>;
}

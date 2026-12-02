import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Film, Heart, LoaderCircle, MessageCircle, Search, Send, Sparkles, Bookmark, X } from "lucide-react";
import Navbar from "../components/main/Navbar";
import { searchMovies } from "../services/MainServices";
import { getFriends } from "../services/friendService";
import { getMovieRecommendations, sendMovieRecommendation, updateMovieRecommendation } from "../services/recommendationService";
import { startConversation } from "../services/messageService";
import { avatarUrl } from "../utils/avatarUrl";
import { getChatSocket } from "../services/realtime";

const poster = (path, size = "w342") => path ? `https://image.tmdb.org/t/p/${size}${path}` : "";
const year = (date) => date?.slice(0, 4) || "Release date unavailable";

function RecommendationCard({ item, box, onAction, busy }) {
  const person = box === "received" ? item.sender : item.recipient;
  return <article className="overflow-hidden rounded-[22px] border border-white/[.08] bg-[#111117] transition hover:border-violet-200/20">
    <div className="flex gap-4 p-4 sm:p-5">
      <Link to={`/movie/${item.movie.id}`} className="h-36 w-24 shrink-0 overflow-hidden rounded-xl bg-white/[.04] sm:h-40 sm:w-28">{item.movie.poster ? <img src={poster(item.movie.poster)} alt={`${item.movie.title} poster`} className="h-full w-full object-cover transition duration-500 hover:scale-105"/> : <span className="flex h-full items-center justify-center text-violet-200"><Film/></span>}</Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2"><Link to={`/profile/${person?._id}`} className="flex min-w-0 flex-1 items-center gap-2"><span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-violet-300/10 text-xs font-bold text-violet-100">{person?.avatar ? <img src={avatarUrl(person.avatar)} alt="" className="h-full w-full object-cover"/> : person?.name?.[0]?.toUpperCase() || "C"}</span><span className="truncate text-xs font-semibold text-[#d5d3df]">{box === "received" ? `From ${person?.name || "a friend"}` : `To ${person?.name || "a friend"}`}</span></Link><span className={`rounded-full px-2 py-1 text-[9px] font-semibold capitalize ${item.status === "liked" ? "bg-rose-300/10 text-rose-200" : item.status === "saved" ? "bg-emerald-300/10 text-emerald-200" : item.status === "dismissed" ? "bg-white/[.06] text-[#858392]" : "bg-violet-300/10 text-violet-100"}`}>{item.status}</span></div>
        <Link to={`/movie/${item.movie.id}`} className="mt-3 block text-lg font-semibold leading-6 text-white hover:text-violet-100">{item.movie.title}</Link>
        <p className="mt-1 text-xs text-[#858392]">{year(item.movie.releaseDate)}{item.movie.rating != null ? ` · ★ ${item.movie.rating.toFixed(1)}` : ""}</p>
        {item.note && <p className="mt-3 rounded-xl border-l-2 border-violet-300/50 bg-white/[.025] px-3 py-2 text-xs leading-5 text-[#b9b7c4]">“{item.note}”</p>}
        <p className="mt-3 text-[10px] text-[#777687]">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(item.createdAt))}</p>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-2 border-t border-white/[.06] px-4 py-3 sm:px-5">
      {box === "received" && (item.status === "sent" || item.status === "viewed") ? <><button disabled={busy} onClick={() => onAction(item._id, "like")} className="inline-flex items-center gap-1.5 rounded-lg bg-violet-300 px-3 py-2 text-xs font-bold text-[#17121f] disabled:opacity-50"><Heart size={14}/>Like & thank them</button><button disabled={busy} onClick={() => onAction(item._id, "save")} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-[#c6c4d0] hover:bg-white/[.05]"><Bookmark size={14}/>Save to watchlist</button><button disabled={busy} onClick={() => onAction(item._id, "dismiss")} className="ml-auto rounded-lg p-2 text-[#777687] hover:bg-white/[.05] hover:text-white" aria-label="Dismiss"><X size={15}/></button></> : <Link to={`/movie/${item.movie.id}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-100 hover:text-white"><Film size={14}/>View movie<ArrowRight size={13}/></Link>}
      <button onClick={async () => { try { const { data } = await startConversation(person?._id); window.location.assign(`/chat/${data._id}`); } catch { window.alert("Could not open this friend conversation."); } }} className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs text-[#9998a8] hover:bg-white/[.05] hover:text-white"><MessageCircle size={14}/>Reply</button>
    </div>
  </article>;
}

export default function Recommendations() {
  const [params, setParams] = useSearchParams();
  const [box, setBox] = useState(params.get("box") === "sent" ? "sent" : "received");
  const [items, setItems] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [to, setTo] = useState(params.get("to") || "");
  const [query, setQuery] = useState("");
  const [movieResults, setMovieResults] = useState([]);
  const [movie, setMovie] = useState(null);
  const [note, setNote] = useState("");
  const [searching, setSearching] = useState(false);
  const [sending, setSending] = useState(false);

  const load = useCallback(async (currentBox = box) => {
    setLoading(true); setError("");
    try { const [{ data }, friendResult] = await Promise.all([getMovieRecommendations({ box: currentBox }), getFriends()]); setItems(data.recommendations); setFriends(friendResult.data); }
    catch (err) { setError(err.response?.data?.message || "Recommendations could not be loaded."); }
    finally { setLoading(false); }
  }, [box]);

  useEffect(() => { const timer = setTimeout(() => { void load(); }, 0); return () => clearTimeout(timer); }, [load]);
  useEffect(() => { const timer = setTimeout(async () => { if (query.trim().length < 2) { setMovieResults([]); return; } setSearching(true); try { setMovieResults((await searchMovies(query)).slice(0, 8)); } catch { setMovieResults([]); } finally { setSearching(false); } }, 300); return () => clearTimeout(timer); }, [query]);
  useEffect(() => { const socket = getChatSocket(); if (!socket) return; const refresh = () => load(); socket.on("recommendation:new", refresh); socket.on("recommendation:liked", refresh); socket.on("connect", refresh); return () => { socket.off("recommendation:new", refresh); socket.off("recommendation:liked", refresh); socket.off("connect", refresh); }; }, [load]);

  async function changeBox(value) { setBox(value); setParams(value === "sent" ? { box: value } : {}); await load(value); }
  async function action(id, verb) { setBusy(id); setError(""); try { const { data } = await updateMovieRecommendation(id, verb); if (verb === "like" && data.reward) setItems((current) => current.map((item) => item._id === id ? { ...item, ...(data.recommendation || {}), status: "liked" } : item)); else setItems((current) => current.map((item) => item._id === id ? { ...item, ...(data.recommendation || {}), status: verb === "save" ? "saved" : verb === "dismiss" ? "dismissed" : "viewed" } : item)); }
    catch (err) { setError(err.response?.data?.message || "That action could not be completed."); } finally { setBusy(""); } }
  async function send() { if (!to || !movie) return; setSending(true); setError(""); try { await sendMovieRecommendation({ recipientId: to, movie, note }); setMovie(null); setQuery(""); setMovieResults([]); setNote(""); setBox("sent"); setParams({ box: "sent" }); await load("sent"); } catch (err) { setError(err.response?.data?.message || "Could not send that movie recommendation."); } finally { setSending(false); } }

  return <><Navbar/><main className="min-h-screen bg-[#09090d] px-4 pb-16 pt-[98px] text-white sm:px-6"><div className="mx-auto max-w-6xl">
    <section className="relative mb-7 overflow-hidden rounded-[26px] border border-white/[.08] bg-[#111117] p-6 sm:p-9"><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_0%,rgba(139,124,246,.18),transparent_50%)]"/><div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div className="max-w-2xl"><p className="flex items-center gap-2 text-[10px] font-bold tracking-[.22em] text-violet-200"><Sparkles size={14}/> YOUR FILM CIRCLE</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A movie is better <span className="font-serif italic text-violet-200">shared.</span></h1><p className="mt-3 text-sm leading-6 text-[#aaa8b8]">Send a thoughtful pick to a friend. When they love it enough to like it, you earn 10 CinePal points.</p></div><Link to="/shop" className="rounded-xl border border-violet-200/15 bg-violet-300/[.08] px-4 py-3 text-sm font-semibold text-violet-100 hover:bg-violet-300/[.14]">Visit Rewards Shop <ArrowRight className="ml-2 inline" size={15}/></Link></div></section>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section><div className="mb-4 flex gap-1 rounded-xl border border-white/[.07] bg-[#111117] p-1">{[["received","For you"],["sent","Sent by you"]].map(([key,label])=><button key={key} onClick={()=>changeBox(key)} className={`flex-1 rounded-lg px-3 py-2.5 text-xs font-semibold ${box===key?"bg-white/10 text-white":"text-[#898796] hover:text-white"}`}>{label}</button>)}</div>{error&&<p role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[.07] p-3 text-sm text-rose-200">{error}</p>}{loading?<div className="flex items-center justify-center gap-2 py-16 text-sm text-[#9998a8]"><LoaderCircle size={17} className="animate-spin"/>Loading your movie picks…</div>:items.length?<div className="space-y-3">{items.map((item)=><RecommendationCard key={item._id} item={item} busy={busy===item._id} onAction={action}/>)}</div>:<div className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center"><Film className="mx-auto text-violet-200"/><h2 className="mt-4 font-semibold">No {box === "sent" ? "sent" : "incoming"} recommendations yet</h2><p className="mt-2 text-sm text-[#858392]">{box === "sent" ? "Pick a film and send it to a friend who will appreciate it." : "When friends send you a movie, it will show up here."}</p></div>}</section>
      <aside className="h-fit rounded-2xl border border-white/[.08] bg-[#111117] p-4 sm:p-5"><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-300/10 text-violet-100"><Send size={16}/></span><div><h2 className="text-sm font-bold">Suggest a movie</h2><p className="text-[10px] text-[#858392]">A personal pick for a friend</p></div></div><label className="mt-4 block text-[10px] font-semibold text-[#9998a8]">Send to<select value={to} onChange={(event)=>setTo(event.target.value)} className="cp-input mt-1.5 text-xs"><option value="">Choose a friend</option>{friends.map((friend)=><option key={friend._id} value={friend._id}>{friend.name} · @{friend.username}</option>)}</select></label><label className="mt-3 block text-[10px] font-semibold text-[#9998a8]">Find a movie<span className="relative mt-1.5 block"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777687]"/><input value={query} onChange={(event)=>{setQuery(event.target.value);setMovie(null);}} placeholder="Search movie titles" className="cp-input py-2.5 pl-9 text-xs"/></span></label>{(searching||movieResults.length>0)&&<div className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-white/[.08] bg-[#171720]">{searching?<p className="p-3 text-xs text-[#858392]">Searching films…</p>:movieResults.map((result)=><button key={result.id} onClick={()=>{setMovie(result);setMovieResults([]);setQuery(result.title);}} className="flex w-full items-center gap-3 border-b border-white/[.05] p-2.5 text-left last:border-0 hover:bg-white/[.04]">{result.poster_path?<img src={poster(result.poster_path,"w92")} alt="" className="h-12 w-8 rounded object-cover"/>:<span className="flex h-12 w-8 items-center justify-center rounded bg-white/[.04]"><Film size={14}/></span>}<span className="min-w-0"><b className="block truncate text-xs text-white">{result.title}</b><small className="text-[10px] text-[#858392]">{year(result.release_date)} · ★ {Number(result.vote_average||0).toFixed(1)}</small></span></button>)}</div>}{movie&&<div className="mt-3 flex gap-3 rounded-xl border border-violet-200/10 bg-violet-300/[.04] p-3">{movie.poster_path&&<img src={poster(movie.poster_path,"w92")} alt="" className="h-14 w-10 rounded object-cover"/>}<div className="min-w-0 flex-1"><p className="text-[9px] uppercase tracking-wider text-violet-200">Selected film</p><p className="mt-1 truncate text-xs font-semibold">{movie.title}</p><p className="mt-1 text-[10px] text-[#858392]">{year(movie.release_date)} · ★ {Number(movie.vote_average||0).toFixed(1)}</p></div><button onClick={()=>{setMovie(null);setQuery("");}} aria-label="Remove movie" className="self-start text-[#858392]"><X size={14}/></button></div>}<label className="mt-3 block text-[10px] font-semibold text-[#9998a8]">A note for them <span className="font-normal text-[#777687]">· optional</span><textarea value={note} maxLength={500} onChange={(event)=>setNote(event.target.value)} placeholder="Why do you think they’ll love it?" rows={3} className="cp-input mt-1.5 resize-none text-xs"/></label><button disabled={!to||!movie||sending} onClick={send} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-3 text-xs font-bold text-[#17121f] transition hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-45">{sending?<LoaderCircle size={15} className="animate-spin"/>:<Send size={14}/>}Send recommendation</button><p className="mt-2 text-center text-[9px] leading-4 text-[#777687]">Each friend can receive one recommendation for a given movie from you.</p></aside>
    </div>
  </div></main></>;
}

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Check, Clapperboard, Film, MessageCircle, Pencil, Users, X } from "lucide-react";
import Navbar from "../components/main/Navbar";
import AvatarPicker from "../components/auth/AvatarPicker";
import { validateAvatar } from "../utils/avatarOptions";
import { getCurrentUser, resetAvatar, updateProfile, uploadAvatar } from "../services/authApi";
import { getFriends } from "../services/friendService";
import { getUserPosts } from "../services/communityService";
import { searchMovies } from "../services/MainServices";
import { avatarUrl } from "../utils/avatarUrl";
import { updateStoredUser, getAuthItem } from "../utils/authStorage";
import { getCommunityList } from "../services/movieCommunityService";
import { updateMatchPreferences } from "../services/matchService";
import { getOwnedRewards } from "../services/shopService";

const posterUrl = (path) => path ? `https://image.tmdb.org/t/p/w300${path}` : "";
const favoriteMovies = (value = []) => value.map((item) => { if (typeof item !== "string") return item; try { return JSON.parse(item); } catch { return { title: item }; } });

function Avatar({ user, size = "h-24 w-24" }) { return <div className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#0b0b10] bg-violet-300/15 text-3xl font-bold text-violet-100 shadow-xl`}>{user?.avatar ? <img src={avatarUrl(user.avatar)} alt={`${user.name} avatar`} className="h-full w-full object-cover"/> : user?.name?.[0]?.toUpperCase()}</div>; }

export default function Profile() {
  const [user, setUser] = useState(JSON.parse(getAuthItem("user") || "null"));
  const [posts, setPosts] = useState([]);
  const [friends, setFriends] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [ownedRewards, setOwnedRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [matchEnabled, setMatchEnabled] = useState(true);
  const [visibility, setVisibility] = useState("public");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Overview");
  const [form, setForm] = useState({ name: "", username: "", bio: "", favouriteGenres: [], favouriteMovies: [], favouriteActors: [], favouriteDirectors: [], coverImage: "" });
  const [avatar, setAvatar] = useState({ file: null, preview: "", value: "" });
  const [movieQuery, setMovieQuery] = useState("");
  const [movieResults, setMovieResults] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([getCurrentUser(), getFriends().catch(() => ({ data: [] })), getCommunityList("joined").catch(() => ({ data: [] })), getOwnedRewards().catch(() => ({ data: { purchases: [] } }))]).then(async ([profile, friendsResponse, communitiesResponse, rewardsResponse]) => {
      if (!active) return;
      setUser(profile);
      setMatchEnabled(profile.matchmakingEnabled !== false);
      setVisibility(profile.profileVisibility || "public");
      updateStoredUser(profile);
      setFriends(friendsResponse.data || []);
      setCommunities(communitiesResponse.data || []);
      setOwnedRewards(rewardsResponse.data?.purchases || []);
      const postsResponse = await getUserPosts(profile._id).catch(() => ({ data: [] }));
      if (active) setPosts(postsResponse.data || []);
    }).catch(() => { if (active) setError("We couldn't load your profile right now."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!movieQuery.trim()) return;
    let active = true;
    const timer = setTimeout(() => searchMovies(movieQuery).then((items) => active && setMovieResults(items.slice(0, 6))).catch(() => active && setMovieResults([])), 350);
    return () => { active = false; clearTimeout(timer); };
  }, [movieQuery]);

  const movies = useMemo(() => favoriteMovies(form.favouriteMovies), [form.favouriteMovies]);
  const openEditor = () => {
    setForm({ name: user.name || "", username: user.username || "", bio: user.bio || "", favouriteGenres: user.favouriteGenres || [], favouriteMovies: user.favouriteMovies || [], favouriteActors: user.favouriteActors || [], favouriteDirectors: user.favouriteDirectors || [], coverImage: user.coverImage || "" });
    setAvatar({ file: null, preview: "", value: user.avatar || "" });
    setError(""); setEditing(true);
  };
  const toggleGenre = (genre) => setForm((current) => ({ ...current, favouriteGenres: current.favouriteGenres.includes(genre) ? current.favouriteGenres.filter((item) => item !== genre) : [...current.favouriteGenres, genre] }));
  const addMovie = (movie) => {
    const current = favoriteMovies(form.favouriteMovies);
    if (!current.some((item) => Number(item.id) === Number(movie.id))) setForm((value) => ({ ...value, favouriteMovies: [...value.favouriteMovies, JSON.stringify({ id: movie.id, title: movie.title, poster: movie.poster_path })] }));
    setMovieQuery(""); setMovieResults([]);
  };
  const removeMovie = (movie) => setForm((value) => ({ ...value, favouriteMovies: favoriteMovies(value.favouriteMovies).filter((item) => item.title !== movie.title).map((item) => JSON.stringify(item)) }));

  async function saveProfile(event) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const avatarError = validateAvatar(avatar.file); if (avatarError) throw new Error(avatarError);
      const profileData = { ...form, username: form.username.trim().toLowerCase(), ...(avatar.value.startsWith("/avatars/") ? { avatar: avatar.value } : {}) };
      const { data } = await updateProfile(profileData);
      let updatedUser = data.user;
      if (avatar.file) updatedUser = (await uploadAvatar(avatar.file)).data.user;
      else if (avatar.value === "") updatedUser = (await resetAvatar()).data.user;
      await updateMatchPreferences({ matchmakingEnabled: matchEnabled, profileVisibility: visibility });
      updatedUser = { ...updatedUser, matchmakingEnabled: matchEnabled, profileVisibility: visibility };
      setUser(updatedUser); updateStoredUser(updatedUser); setEditing(false);
    } catch (saveError) { setError(saveError.response?.data?.message || saveError.message || "Unable to save your profile."); }
    finally { setSaving(false); }
  }

  if (loading) return <><Navbar/><main className="min-h-screen bg-[#09090d] px-6 pt-28"><div className="mx-auto max-w-5xl animate-pulse"><div className="h-56 rounded-3xl bg-white/[.04]"/><div className="mt-6 h-40 rounded-3xl bg-white/[.04]"/></div></main></>;
  if (!user) return <main className="flex min-h-screen items-center justify-center bg-[#09090d] text-white">Sign in to view your profile.</main>;

  const tabs = ["Overview", "Favorites", "Watchlist", "Reviews", "Posts", "Friends", "Communities"];
  const tasteCompletion = Math.round(([user.favouriteMovies, user.favouriteGenres, user.favouriteActors, user.favouriteDirectors].filter((items) => items?.length).length / 4) * 100);
  const statItems = [{ label: "Friends", value: friends.length, icon: Users }, { label: "Reviews", value: posts.filter((post) => post.postType === "review" || post.rating).length, icon: Film }, { label: "Posts", value: posts.length, icon: MessageCircle }, { label: "Communities", value: communities.length, icon: Clapperboard }];
  return <><Navbar/><main className="min-h-screen bg-[#09090d] pb-16 pt-[92px] text-white"><div className="mx-auto w-[min(100%-32px,1080px)] sm:w-[min(100%-48px,1080px)]">
    <section className="relative overflow-hidden rounded-[28px] border border-white/[.08] bg-[#111117]">
      <div className="relative h-44 overflow-hidden sm:h-60">{user.coverImage ? <img src={user.coverImage} alt="Profile cover" className="h-full w-full object-cover"/> : <div className="h-full bg-[radial-gradient(ellipse_at_70%_15%,rgba(129,140,248,.3),transparent_40%),linear-gradient(120deg,#16151f,#25203b_55%,#111117)]"/>}<div className="absolute inset-0 bg-gradient-to-t from-[#111117] via-[#111117]/15 to-transparent"/><div className="absolute right-4 top-4 rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-[10px] text-white/60 backdrop-blur">CINEPAL MEMBER</div></div>
      <div className="relative -mt-12 flex flex-col gap-5 px-5 pb-6 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between sm:px-8"><div className="flex flex-col gap-4 sm:flex-row sm:items-end"><Avatar user={user}/><div className="pb-1"><h1 className="text-2xl font-semibold tracking-tight">{user.name}</h1><p className="mt-1 text-sm text-violet-200">@{user.username || "cinephile"}</p>{user.bio&&<p className="mt-2 max-w-xl text-sm leading-6 text-[#b7b5c2]">{user.bio}</p>}<p className="mt-2 text-[11px] text-[#777687]">{user.createdAt ? `CinePal member since ${new Intl.DateTimeFormat(undefined,{month:"long",year:"numeric"}).format(new Date(user.createdAt))}` : "CinePal member"}</p></div></div><button onClick={openEditor} className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-white/[.04] px-4 py-2.5 text-sm font-semibold transition hover:bg-white/[.08] sm:self-end"><Pencil size={15}/>Edit profile</button></div>
      <div className="grid grid-cols-2 border-t border-white/[.06] sm:grid-cols-4">{statItems.map(({label,value,icon:Icon})=><div key={label} className="flex items-center gap-3 border-b border-r border-white/[.06] px-5 py-4 last:border-r-0 sm:justify-center sm:border-b-0"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-300/[.08] text-violet-200"><Icon size={16}/></span><div><p className="text-lg font-semibold">{value}</p><p className="text-[10px] text-[#858392]">{label}</p></div></div>)}</div>
    </section>
    <div className="mt-7 flex gap-1 overflow-x-auto border-b border-white/[.08] pb-px">{tabs.map((item)=><button key={item} onClick={()=>setTab(item)} className={`shrink-0 border-b-2 px-4 py-3 text-xs font-semibold transition ${tab===item?"border-violet-300 text-white":"border-transparent text-[#858392] hover:text-white"}`}>{item}</button>)}</div>
    {tab==="Overview"&&<div className="mt-5 rounded-2xl border border-violet-200/10 bg-violet-300/[.035] p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.16em] text-violet-200">TASTE PROFILE</p><p className="mt-1 text-sm">{tasteCompletion}% complete</p></div><Link to="/match" className="rounded-lg border border-violet-300/15 px-3 py-2 text-[10px] font-semibold text-violet-100">Discover film people</Link></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet-300 transition-all" style={{width:`${tasteCompletion}%`}}/></div></div>}
    <section className="mt-6">
      {(tab==="Overview"||tab==="Favorites")&&<div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]"><div className="rounded-2xl border border-white/[.07] bg-[#111117] p-5 sm:p-6"><div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.18em] text-violet-200">TASTE PROFILE</p><h2 className="mt-1 text-lg font-semibold">Favorite movies</h2></div><Film size={17} className="text-violet-200"/></div>{movies.length?<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{movies.map((movie,index)=><div key={`${movie.id||movie.title}-${index}`} className="overflow-hidden rounded-xl border border-white/[.06] bg-black/20">{movie.poster&&<img src={posterUrl(movie.poster)} alt="" className="aspect-[2/3] w-full object-cover"/>}<p className="p-2.5 text-xs font-semibold">{movie.title}</p></div>)}</div>:<p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-[#858392]">Add the films that feel like yours.</p>}</div>
      <div className="rounded-2xl border border-white/[.07] bg-[#111117] p-5 sm:p-6"><div className="mb-4 flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.18em] text-violet-200">YOUR GENRES</p><h2 className="mt-1 text-lg font-semibold">Favorite genres</h2></div><Clapperboard size={17} className="text-violet-200"/></div>{user.favouriteGenres?.length?<div className="flex flex-wrap gap-2">{user.favouriteGenres.map((genre)=><span key={genre} className="rounded-full border border-violet-300/15 bg-violet-300/[.06] px-3 py-1.5 text-xs text-violet-100">{genre}</span>)}</div>:<p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-[#858392]">Choose a few genres to tune your discovery feed.</p>}</div></div>}
      {(tab==="Overview"||tab==="Watchlist")&&<div className="mt-5 rounded-2xl border border-white/[.07] bg-[#111117] p-5 sm:p-6"><div className="mb-3 flex items-center gap-2"><Bookmark size={16} className="text-violet-200"/><h2 className="font-semibold">Watchlist</h2></div><p className="text-sm text-[#858392]">{user.watchlist?.length?`${user.watchlist.length} films saved for later.`:"Your watchlist is ready for the next great find."}</p><Link to="/watchlist" className="mt-3 inline-block text-xs font-semibold text-violet-200 hover:text-white">Open watchlist →</Link></div>}
      {tab==="Overview"&&<div className="mt-5 rounded-2xl border border-white/[.07] bg-[#111117] p-5 sm:p-6"><div className="mb-3 flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.16em] text-violet-200">YOUR COLLECTION</p><h2 className="mt-1 font-semibold">Profile customizations</h2></div><Link to="/shop" className="text-xs font-semibold text-violet-200 hover:text-white">Rewards shop →</Link></div>{ownedRewards.length?<div className="flex flex-wrap gap-2">{ownedRewards.map((purchase)=><span key={purchase._id} className={`rounded-full border px-3 py-1.5 text-xs ${purchase.equipped?"border-violet-200/25 bg-violet-300/10 text-violet-100":"border-white/[.08] bg-white/[.025] text-[#a5a3b1]"}`}>{purchase.item?.name}{purchase.equipped?" · Equipped":""}</span>)}</div>:<p className="text-sm text-[#858392]">Earn CinePal points from movie picks to personalize your profile.</p>}</div>}
      {(tab==="Overview"||tab==="Reviews"||tab==="Posts")&&<div className="mt-5"><div className="mb-3 flex items-center gap-2"><MessageCircle size={16} className="text-violet-200"/><h2 className="font-semibold">{tab==="Reviews"?"Movie reviews":"Recent posts"}</h2></div>{posts.filter((post)=>tab!=="Reviews"||post.postType==="review"||post.rating).length?posts.filter((post)=>tab!=="Reviews"||post.postType==="review"||post.rating).slice(0,8).map((post)=><article key={post._id} className="mb-3 rounded-2xl border border-white/[.07] bg-[#111117] p-5"><div className="flex items-center justify-between gap-3"><span className="text-[10px] font-bold uppercase tracking-[.15em] text-violet-200">{post.postType||"Discussion"}</span>{post.rating&&<span className="text-xs text-amber-200">★ {post.rating}/10</span>}</div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#d0ced8]">{post.text}</p>{post.movie?.title&&<p className="mt-3 text-xs text-[#858392]">On {post.movie.title}</p>}</article>):<div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-[#858392]">No {tab.toLowerCase()} yet. Your next great contribution starts here.</div>}</div>}
      {tab==="Friends"&&<div className="grid gap-3 sm:grid-cols-2">{friends.length?friends.map((friend)=><Link key={friend._id} to={`/profile/${friend._id}`} className="flex items-center gap-3 rounded-2xl border border-white/[.07] bg-[#111117] p-4 transition hover:border-violet-200/20"><Avatar user={friend} size="h-12 w-12"/><div><p className="text-sm font-semibold">{friend.name}</p><p className="mt-1 text-xs text-[#858392]">@{friend.username}</p></div><span className="ml-auto text-[10px] text-[#777687]">{friend.isOnline?"Online":"CinePal friend"}</span></Link>):<div className="col-span-full rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-[#858392]">Your film circle starts with a friend.</div>}</div>}
      {tab==="Communities"&&(communities.length?<div className="grid gap-3 sm:grid-cols-2">{communities.map((community)=><Link key={community._id} to={`/community/${community.tmdbId}`} className="flex items-center gap-3 rounded-2xl border border-white/[.07] bg-[#111117] p-4 hover:border-violet-200/20">{community.posterPath&&<img src={posterUrl(community.posterPath)} alt="" className="h-16 w-11 rounded-md object-cover"/>}<div><p className="text-sm font-semibold">{community.title}</p><p className="mt-1 text-xs text-[#858392]">Movie community</p></div><Clapperboard size={16} className="ml-auto text-violet-200"/></Link>)}</div>:<div className="rounded-2xl border border-dashed border-white/10 p-10 text-center"><Clapperboard className="mx-auto mb-3 text-violet-200"/><p className="text-sm text-[#858392]">Join a movie community to find your discussion circles.</p><Link to="/community" className="mt-3 inline-block text-xs font-semibold text-violet-200">Explore communities →</Link></div>)}
    </section>
  </div></main>
  {editing&&<div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5"><form onSubmit={saveProfile} className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-white/10 bg-[#111117] p-5 shadow-2xl sm:rounded-[28px] sm:p-7"><div className="mb-5 flex items-center justify-between"><div><p className="text-[10px] font-bold tracking-[.2em] text-violet-200">PROFILE SETTINGS</p><h2 className="mt-1 text-xl font-semibold">Edit your profile</h2></div><button type="button" onClick={()=>setEditing(false)} aria-label="Close profile editor" className="rounded-xl p-2 text-[#9998a8] hover:bg-white/[.06] hover:text-white"><X size={19}/></button></div>{error&&<p role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[.08] px-3 py-2.5 text-sm text-rose-200">{error}</p>}
    <div className="space-y-4"><label className="block text-xs font-semibold text-[#c6c4d0]">Display name<input value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} className="cp-input mt-1.5" maxLength={80}/></label><label className="block text-xs font-semibold text-[#c6c4d0]">Username<input value={form.username} onChange={(e)=>setForm({...form,username:e.target.value.replace(/\s/g,"")})} className="cp-input mt-1.5" maxLength={24}/></label><label className="block text-xs font-semibold text-[#c6c4d0]">Bio<textarea value={form.bio} onChange={(e)=>setForm({...form,bio:e.target.value})} className="cp-input mt-1.5 resize-none" rows={3} maxLength={280}/></label><AvatarPicker value={avatar.preview||avatar.value} onChange={setAvatar} compact/><label className="block text-xs font-semibold text-[#c6c4d0]">Cover image URL <span className="font-normal text-[#777687]">· optional</span><input value={form.coverImage} onChange={(e)=>setForm({...form,coverImage:e.target.value})} placeholder="https://…" className="cp-input mt-1.5"/></label><div><p className="mb-2 text-xs font-semibold text-[#c6c4d0]">Favorite genres</p><div className="flex flex-wrap gap-2">{["Action","Adventure","Animation","Comedy","Crime","Drama","Fantasy","Horror","Mystery","Romance","Science Fiction","Thriller","Documentary","War","Western"].map((genre)=>{const selected=form.favouriteGenres.includes(genre);return <button key={genre} type="button" onClick={()=>toggleGenre(genre)} className={`rounded-full border px-3 py-1.5 text-xs transition ${selected?"border-violet-200/30 bg-violet-300/15 text-violet-100":"border-white/10 text-[#9998a8] hover:text-white"}`}>{selected&&<Check size={11} className="mr-1 inline"/>}{genre}</button>;})}</div></div><div><label className="block text-xs font-semibold text-[#c6c4d0]">Find a favorite movie<input value={movieQuery} onChange={(e)=>setMovieQuery(e.target.value)} placeholder="Search TMDB movies…" className="cp-input mt-1.5"/></label>{movieQuery.trim()&&movieResults.length>0&&<div className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-white/10 bg-[#0b0b10]">{movieResults.map((movie)=><button type="button" key={movie.id} onClick={()=>addMovie(movie)} className="flex w-full items-center gap-3 border-b border-white/[.05] px-3 py-2 text-left hover:bg-white/[.04]"><span className="h-11 w-8 overflow-hidden rounded bg-white/5">{movie.poster_path&&<img alt="" src={posterUrl(movie.poster_path)} className="h-full w-full object-cover"/>}</span><span className="text-xs">{movie.title} <span className="text-[#777687]">{movie.release_date?.slice(0,4)}</span></span></button>)}</div>}<div className="mt-2 flex flex-wrap gap-2">{movies.map((movie,index)=><button key={`${movie.title}-${index}`} type="button" onClick={()=>removeMovie(movie)} className="inline-flex items-center gap-1 rounded-full border border-violet-300/15 bg-violet-300/[.07] px-2.5 py-1 text-[11px] text-violet-100">{movie.title}<X size={12}/></button>)}</div></div></div>
    <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold text-[#c6c4d0]">Favorite actors <span className="font-normal text-[#777687]">· separate with commas</span><input value={form.favouriteActors.join(", ")} onChange={(event)=>setForm({...form,favouriteActors:event.target.value.split(",").map((value)=>value.trim()).filter(Boolean)})} placeholder="Actor names" className="cp-input mt-1.5"/></label><label className="block text-xs font-semibold text-[#c6c4d0]">Favorite directors <span className="font-normal text-[#777687]">· separate with commas</span><input value={form.favouriteDirectors.join(", ")} onChange={(event)=>setForm({...form,favouriteDirectors:event.target.value.split(",").map((value)=>value.trim()).filter(Boolean)})} placeholder="Director names" className="cp-input mt-1.5"/></label></div>
    <div className="rounded-xl border border-white/[.07] bg-black/15 p-4"><p className="mb-3 text-xs font-semibold text-white">Match discovery & privacy</p><label className="flex items-center gap-2 text-xs text-[#c6c4d0]"><input type="checkbox" checked={matchEnabled} onChange={(event)=>setMatchEnabled(event.target.checked)} className="accent-violet-300"/>Include me in CinePal Match</label><label className="mt-3 block text-xs text-[#c6c4d0]">Who can be recommended to each other?<select value={visibility} onChange={(event)=>setVisibility(event.target.value)} className="cp-input mt-1.5"><option value="public">Everyone on CinePal Match</option><option value="friends">Friends only</option></select></label></div>
    <div className="mt-6 flex justify-end gap-2 border-t border-white/[.07] pt-4"><button type="button" onClick={()=>setEditing(false)} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-[#c6c4d0]">Cancel</button><button disabled={saving} className="rounded-xl bg-violet-300 px-5 py-2.5 text-sm font-bold text-[#17121f] disabled:opacity-50">{saving?"Saving…":"Save changes"}</button></div>
  </form></div>}</>;
}

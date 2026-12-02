import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Flame, MessageCircle, Search, Sparkles, Users, Radio } from "lucide-react";
import Navbar from "../components/main/Navbar";
import { getPopularMovies, getMoviesByGenre, getTrendingMovies, searchMovies } from "../services/MainServices";
import { getCommunityActivity, getCommunityList } from "../services/movieCommunityService";
import { genreMap } from "../data/genreMap";
import { getCurrentUser } from "../services/userService";

const POSTER = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";
const GENRES = ["All", "Action", "Adventure", "Animation", "Comedy", "Crime", "Drama", "Fantasy", "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller"];

function CommunityCard({ movie, compact = false }) {
  const navigate = useNavigate();
  const id = movie.tmdbId || movie.id;
  const title = movie.title;
  return <button onClick={() => navigate(`/community/${id}`)} className={`group relative flex shrink-0 overflow-hidden rounded-2xl border border-white/[.08] bg-[#111117] text-left transition duration-300 hover:-translate-y-1 hover:border-violet-300/25 hover:shadow-2xl hover:shadow-black/30 ${compact ? "w-[205px]" : "w-[230px] sm:w-[250px]"}`}>
    <div className={`relative w-full ${compact ? "aspect-[2/2.35]" : "aspect-[2/2.55]"}`}>
      {movie.posterPath || movie.poster_path ? <img src={`${POSTER}${movie.posterPath || movie.poster_path}`} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"/> : <div className="flex h-full items-center justify-center bg-[#191923] text-xs text-[#858392]">Poster unavailable</div>}
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/30 to-transparent"/>
      {movie.unreadChatCount > 0 && <span className="absolute right-3 top-3 flex h-6 min-w-6 items-center justify-center rounded-full bg-violet-300 px-1.5 text-[10px] font-bold text-[#15121f]">{movie.unreadChatCount}</span>}
      <div className="absolute inset-x-0 bottom-0 p-4">
        {movie.isMember && <p className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-violet-200">Your community</p>}
        <h3 className="line-clamp-1 text-base font-bold text-white">{title}</h3>
        <p className="mt-2 flex items-center gap-3 text-[11px] text-white/65"><span className="flex items-center gap-1"><Users size={12}/>{movie.memberCount || 0}</span><span className="flex items-center gap-1"><MessageCircle size={12}/>{movie.discussionCount || 0} discussions</span></p>
        {movie.onlineCount > 0 && <p className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-200"><Radio size={10}/>{movie.onlineCount} chatting now</p>}
      </div>
      <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white opacity-0 backdrop-blur transition group-hover:opacity-100"><ArrowRight size={15}/></span>
    </div>
  </button>;
}

function MovieRow({ title, eyebrow, icon: Icon, movies, loading, emptyText }) {
  if (!loading && !movies.length) return null;
  return <section className="mb-11">
    <div className="mb-4 flex items-end justify-between gap-3"><div><p className="cp-eyebrow mb-1 flex items-center gap-1.5">{Icon && <Icon size={13}/ >}{eyebrow}</p><h2 className="text-xl font-bold sm:text-2xl">{title}</h2></div><Link to="/search" className="hidden items-center gap-1 text-xs font-semibold text-[#aaa8b8] transition hover:text-violet-200 sm:flex">Explore films<ArrowRight size={14}/></Link></div>
    {loading ? <div className="flex gap-4 overflow-hidden">{[1,2,3,4,5].map((key)=><div key={key} className="aspect-[2/2.55] w-[220px] shrink-0 animate-pulse rounded-2xl bg-[#171720]"/>)}</div> : movies.length ? <div className="flex gap-4 overflow-x-auto pb-3">{movies.map((movie)=><CommunityCard key={movie.tmdbId || movie.id} movie={movie}/>)}</div> : <p className="text-sm text-[#858392]">{emptyText}</p>}
  </section>;
}

export default function Community() {
  const [trending, setTrending] = useState([]);
  const [joined, setJoined] = useState([]);
  const [active, setActive] = useState([]);
  const [popularCommunities, setPopularCommunities] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("All");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    async function load() {
      setLoading(true);
      try {
        const [trendingData, popularData, joinedData, activeData, popularCommunityData, user] = await Promise.all([
          genre === "All" ? getTrendingMovies() : getMoviesByGenre(genreMap[genre]),
          getPopularMovies(), getCommunityList("joined"), getCommunityList("active"), getCommunityList("popular"), getCurrentUser(),
        ]);
        const trendingMovies = (trendingData.results || []).slice(0, 18);
        const popularMovies = (popularData.results || []).slice(0, 18);
        const ids = [...new Set([...trendingMovies, ...popularMovies].map((movie) => movie.id))];
        const activity = ids.length ? (await getCommunityActivity(ids)).data : [];
        const byId = new Map(activity.map((community) => [Number(community.tmdbId), community]));
        const hydrate = (movies) => movies.map((movie) => ({ ...movie, ...(byId.get(Number(movie.id)) || {}) }));
        const favoriteGenreIds = (user.favouriteGenres || []).map((name) => genreMap[name]).filter(Boolean);
        const recommendations = favoriteGenreIds.length ? popularMovies.filter((movie) => (movie.genre_ids || []).some((id) => favoriteGenreIds.includes(id))) : popularMovies;
        if (live) { setTrending(hydrate(trendingMovies)); setRecommended(hydrate(recommendations.length ? recommendations : popularMovies)); setJoined(joinedData.data); setActive(activeData.data); setPopularCommunities(popularCommunityData.data); setError(""); }
      } catch (err) { if (live) setError(err.response?.data?.message || "Movie communities could not be loaded. Check the TMDB key and API connection."); }
      finally { if (live) setLoading(false); }
    }
    load();
    return () => { live = false; };
  }, [genre]);

  useEffect(() => {
    let live = true;
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) { setSearchResults([]); return; }
      setSearching(true);
      try {
        const results = await searchMovies(query.trim());
        const movies = results.slice(0, 20);
        const activity = movies.length ? (await getCommunityActivity(movies.map((movie) => movie.id))).data : [];
        const byId = new Map(activity.map((community) => [Number(community.tmdbId), community]));
        if (live) setSearchResults(movies.map((movie) => ({ ...movie, ...(byId.get(Number(movie.id)) || {}) })));
      } catch { if (live) setError("Search is unavailable right now."); }
      finally { if (live) setSearching(false); }
    }, 350);
    return () => { live = false; clearTimeout(timer); };
  }, [query]);

  const featured = useMemo(() => trending.find((movie) => movie.backdrop_path) || trending[0], [trending]);
  const searchMode = query.trim().length >= 2;

  return <div className="cp-page min-h-screen">
    <Navbar />
    {!featured && !searchMode && <div className="h-[72px]"/>}
    {featured && !searchMode && <section className="relative mt-[72px] h-[360px] overflow-hidden border-b border-white/[.06] sm:h-[420px]">
      {featured.backdrop_path && <img src={`${BACKDROP}${featured.backdrop_path}`} alt="" className="absolute inset-0 h-full w-full object-cover object-center opacity-50"/>}
      <div className="absolute inset-0 bg-gradient-to-r from-[#09090d] via-[#09090d]/80 to-[#09090d]/25"/><div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-black/15"/>
      <div className="cp-shell relative flex h-full items-end pb-8 sm:pb-10"><div className="max-w-2xl"><p className="cp-eyebrow mb-2 flex items-center gap-1.5"><Sparkles size={13}/>CinePal communities</p><h1 className="text-3xl font-extrabold sm:text-5xl">Every film has a story.<br/>Every fan has a theory.</h1><p className="mt-3 max-w-lg text-sm text-[#d0ced8] sm:text-base">Find your people in focused spaces for the movies you love.</p><Link to={`/community/${featured.id}`} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-300 px-4 py-3 text-sm font-bold text-[#17121f] transition hover:bg-violet-200">Enter {featured.title}<ArrowRight size={16}/></Link></div></div>
    </section>}

    <main className="cp-shell py-8 sm:py-10">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="cp-eyebrow mb-2">Explore together</p><h2 className="text-2xl font-extrabold sm:text-3xl">Discover movie communities</h2><p className="mt-2 text-sm text-[#9998a8]">A room for every film worth talking about.</p></div><label className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[.035] px-4 sm:max-w-sm"><Search size={17} className="text-[#858392]"/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search a movie title…" className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-[#777687]"/></label></div>

      {error && <div className="mb-6 rounded-xl border border-rose-300/15 bg-rose-300/[.07] px-4 py-3 text-sm text-rose-200">{error}</div>}

      {searchMode ? <section><div className="mb-5 flex items-center justify-between"><div><p className="cp-eyebrow">Movie search</p><h2 className="mt-1 text-xl font-bold">Results for “{query}”</h2></div>{searching && <span className="text-xs text-[#858392]">Searching TMDB…</span>}</div>{searchResults.length ? <div className="flex flex-wrap gap-4">{searchResults.map((movie)=><CommunityCard key={movie.id} movie={movie}/>)}</div> : !searching && <p className="rounded-2xl border border-white/[.07] bg-white/[.025] px-5 py-10 text-center text-sm text-[#858392]">No movies found. Try another title.</p>}</section> : <>
        <div className="mb-8 -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">{GENRES.map((item)=><button key={item} onClick={()=>setGenre(item)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${genre===item ? "border-violet-300/25 bg-violet-300/15 text-violet-100" : "border-white/[.08] bg-white/[.025] text-[#aaa8b8] hover:bg-white/[.06] hover:text-white"}`}>{item}</button>)}</div>
        <MovieRow title={genre === "All" ? "Trending movie communities" : `${genre} communities`} eyebrow="Popular right now" icon={Flame} movies={trending} loading={loading} emptyText="No trending movies available right now."/>
        <MovieRow title="Popular communities" eyebrow="Most members" icon={Users} movies={popularCommunities} loading={false} emptyText="Communities appear here as movie fans start conversations."/>
        <MovieRow title="Recently active" eyebrow="Fresh discussions" icon={MessageCircle} movies={active.slice().sort((a,b)=>new Date(b.lastActivityAt)-new Date(a.lastActivityAt))} loading={false} emptyText="No recent activity yet."/>
        <MovieRow title="Recommended for your taste" eyebrow="Based on your favorite genres" icon={Sparkles} movies={recommended} loading={loading} emptyText="No recommended movies available right now."/>
        {joined.length > 0 && <MovieRow title="Your communities" eyebrow="Your circle" icon={Users} movies={joined} loading={false}/>}
      </>}
    </main>
  </div>;
}

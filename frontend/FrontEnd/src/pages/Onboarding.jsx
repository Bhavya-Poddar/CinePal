import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Clapperboard, Film, SkipForward, Sparkles } from "lucide-react";
import { completeOnboarding } from "../services/authApi";
import { getAuthItem, updateStoredUser } from "../utils/authStorage";
import { getTrendingMovies } from "../services/MainServices";
import { searchActors } from "../services/tmdbServices";

const GENRES = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama", "Fantasy", "Horror", "Mystery", "Romance", "Science Fiction", "Thriller", "War", "Western"];
const image = (path) => path ? `https://image.tmdb.org/t/p/w300${path}` : "";

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [genres, setGenres] = useState([]);
  const [movies, setMovies] = useState([]);
  const [bio, setBio] = useState(() => JSON.parse(getAuthItem("user") || "{}").bio || "");
  const [personQuery, setPersonQuery] = useState("");
  const [personKind, setPersonKind] = useState("actor");
  const [people, setPeople] = useState([]);
  const [actors, setActors] = useState([]);
  const [directors, setDirectors] = useState([]);
  const [movieList, setMovieList] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const filtered = useMemo(() => movieList.filter((movie) => movie.title?.toLowerCase().includes(query.toLowerCase())), [movieList, query]);

  async function finish(skip = false) {
    setLoading(true); setError("");
    try {
      const { data } = await completeOnboarding({ favouriteGenres: skip ? [] : genres, favouriteMovies: skip ? [] : movies.map(({ id, title, poster_path }) => JSON.stringify({ id, title, poster: poster_path })), favouriteActors: skip ? [] : actors, favouriteDirectors: skip ? [] : directors, bio: skip ? "" : bio });
      updateStoredUser(data.user);
      navigate("/main", { replace: true });
    } catch (requestError) { setError(requestError.response?.data?.message || "Couldn't save your preferences. Try again."); }
    finally { setLoading(false); }
  }

  async function loadMovies() {
    if (movieList.length) return;
    setLoading(true); setError("");
    try { const data = await getTrendingMovies(); setMovieList(data.results || []); }
    catch { setError("Movie picks are unavailable at the moment. You can continue and add favorites later."); }
    finally { setLoading(false); }
  }

  const next = () => { if (step === 0) { setStep(1); loadMovies(); } else setStep((current) => Math.min(current + 1, 2)); };
  const toggleGenre = (genre) => setGenres((current) => current.includes(genre) ? current.filter((item) => item !== genre) : [...current, genre]);
  const toggleMovie = (movie) => setMovies((current) => current.some((item) => item.id === movie.id) ? current.filter((item) => item.id !== movie.id) : [...current, movie]);

  useEffect(() => {
    if (!personQuery.trim()) return undefined;
    let active = true;
    const timer = setTimeout(() => searchActors(personQuery).then((results) => { if (active) setPeople(results.slice(0, 6)); }).catch(() => { if (active) setPeople([]); }), 350);
    return () => { active = false; clearTimeout(timer); };
  }, [personQuery]);
  const togglePerson = (person) => {
    const value = person.name;
    const setter = personKind === "actor" ? setActors : setDirectors;
    setter((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  return <main className="min-h-screen bg-[#09090d] px-4 pb-10 pt-8 text-white sm:px-6 sm:pt-12"><div className="mx-auto max-w-5xl">
    <div className="mb-8 flex items-center justify-between"><a href="/main" className="flex items-center gap-2 text-lg font-extrabold"> <Clapperboard className="text-violet-200" size={21}/>cine<span className="-ml-2 text-violet-300">pal</span></a><button disabled={loading} onClick={()=>finish(true)} className="inline-flex items-center gap-1.5 text-sm text-[#9998a8] transition hover:text-white"><SkipForward size={15}/>Skip setup</button></div>
    <div className="mb-8"><div className="flex justify-between text-[10px] font-bold tracking-[.2em] text-violet-200"><span>PERSONALIZE YOUR EXPERIENCE</span><span>STEP {step+1} OF 3</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet-300 transition-all duration-500" style={{width:`${((step+1)/3)*100}%`}}/></div></div>
    <div className="mb-7"><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{step===0?"What kind of films move you?":step===1?"Pick a few favorites.":"Your CinePal, your story."}</h1><p className="mt-2 text-sm text-[#9998a8]">{step===0?"Choose the genres you gravitate toward. You can change these any time.":step===1?"Choose a few movies from current TMDB picks. This step is optional.":"Add a short bio, then find your people."}</p></div>
    {error&&<p role="alert" className="mb-5 rounded-xl border border-rose-300/15 bg-rose-300/[.08] p-3 text-sm text-rose-200">{error}</p>}
    {step===0&&<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">{GENRES.map((genre)=>{const selected=genres.includes(genre);return <button key={genre} onClick={()=>toggleGenre(genre)} className={`flex min-h-20 items-end justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition hover:-translate-y-0.5 ${selected?"border-violet-200/40 bg-violet-300/15 text-white":"border-white/[.08] bg-[#111117] text-[#c6c4d0] hover:border-white/20"}`}><span>{genre}</span>{selected&&<Check size={16} className="text-violet-200"/>}</button>;})}</div>}
    {step===1&&<><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Filter the picks…" className="cp-input mb-4 max-w-sm"/><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">{filtered.slice(0,20).map((movie)=>{const selected=movies.some((item)=>item.id===movie.id);return <button key={movie.id} onClick={()=>toggleMovie(movie)} className={`group relative overflow-hidden rounded-2xl border text-left transition ${selected?"border-violet-200/50 ring-2 ring-violet-300/25":"border-white/10 hover:border-white/30"}`}><div className="aspect-[2/3] bg-[#191820]">{movie.poster_path&&<img src={image(movie.poster_path)} alt="" className="h-full w-full object-cover transition group-hover:scale-105"/>}</div><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-3 pt-10"><p className="line-clamp-2 text-xs font-semibold">{movie.title}</p><p className="mt-1 text-[10px] text-white/55">{movie.release_date?.slice(0,4)}</p></div>{selected&&<span className="absolute right-2 top-2 rounded-full bg-violet-300 p-1 text-black"><Check size={14}/></span>}</button>;})}{!filtered.length&&<div className="col-span-full rounded-2xl border border-white/10 bg-[#111117] p-10 text-center text-sm text-[#9998a8]">{loading?"Loading movie picks…":"No movie picks found."}</div>}</div></>}
    {step===2&&<div className="max-w-2xl rounded-3xl border border-white/[.08] bg-[#111117] p-5 sm:p-7"><div className="mb-5 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-300/10 text-violet-200"><Sparkles size={21}/></span><div><p className="font-semibold">Make it yours</p><p className="mt-1 text-xs text-[#9998a8]">Your favorite genres and movies are saved to your profile.</p></div></div><label className="block"><span className="mb-2 block text-xs font-semibold text-[#c6c4d0]">Short bio · optional</span><textarea value={bio} onChange={(event)=>setBio(event.target.value)} maxLength={280} rows={3} placeholder="Tell the community what you love watching…" className="cp-input resize-none"/><span className="mt-1 block text-right text-[10px] text-[#777687]">{bio.length}/280</span></label><div className="mt-5"><div className="mb-2 flex gap-2">{["actor","director"].map((kind)=><button key={kind} onClick={()=>setPersonKind(kind)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${personKind===kind?"bg-violet-300/15 text-violet-100":"text-[#858392]"}`}>{kind}</button>)}</div><input value={personQuery} onChange={(event)=>setPersonQuery(event.target.value)} placeholder={`Search favorite ${personKind}s on TMDB…`} className="cp-input"/>{personQuery.trim()&&<div className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-white/10 bg-[#0b0b10]">{people.map((person)=><button key={person.id} onClick={()=>togglePerson(person)} className="flex w-full items-center gap-3 border-b border-white/[.05] px-3 py-2 text-left text-xs hover:bg-white/[.04]"><span>{person.name}</span><span className="ml-auto text-[10px] text-[#777687]">{person.known_for_department}</span></button>)}</div>}<div className="mt-2 flex flex-wrap gap-1.5">{[...actors.map((name)=>({name,type:"actor"})),...directors.map((name)=>({name,type:"director"}))].map((item)=><span key={`${item.type}-${item.name}`} className="rounded-full bg-violet-300/[.08] px-2.5 py-1 text-[10px] text-violet-100">{item.name} · {item.type}</span>)}</div></div><div className="mt-5 flex flex-wrap gap-2">{genres.map((genre)=><span key={genre} className="rounded-full border border-violet-300/15 bg-violet-300/[.07] px-3 py-1 text-xs text-violet-100">{genre}</span>)}</div><div className="mt-4 flex items-center gap-2 text-xs text-[#9998a8]"><Film size={15} className="text-violet-200"/>{movies.length} favorite {movies.length===1?"movie":"movies"} selected</div></div>}
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.08] pt-5"><button disabled={step===0||loading} onClick={()=>setStep((current)=>current-1)} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-[#c6c4d0] hover:bg-white/[.05] disabled:opacity-35"><ArrowLeft size={16}/>Back</button><p className="text-xs text-[#777687]">You can skip now and personalize your profile later.</p>{step<2?<button onClick={next} className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-5 py-3 text-sm font-bold text-[#17121f] hover:bg-violet-200">Continue<ArrowRight size={16}/></button>:<button disabled={loading} onClick={()=>finish(false)} className="inline-flex items-center gap-2 rounded-xl bg-violet-300 px-5 py-3 text-sm font-bold text-[#17121f] hover:bg-violet-200 disabled:opacity-50">{loading?"Saving…":"Finish setup"}<ArrowRight size={16}/></button>}</div>
  </div></main>;
}

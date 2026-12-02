import { useEffect, useState } from "react";
import MovieCard from "./MovieCard";
import { getTrendingMovies } from "../../services/MainServices";

export default function MovieRow() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMovies() {
      const data = await getTrendingMovies();
      setMovies(data.results || []);
      setLoading(false);
    }

    loadMovies().catch(() => setLoading(false));
  }, []);

  return (
    <section className="cp-shell relative z-10 py-12 md:py-16">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div><p className="cp-eyebrow mb-2">The conversation</p><h2 className="text-2xl font-bold text-white md:text-3xl">Trending this week</h2></div>
        <span className="hidden text-xs text-[#858392] sm:block">Popular with movie lovers</span>
      </div>
      {loading ? <div className="flex gap-4 overflow-hidden">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="w-[158px] shrink-0 sm:w-[190px]"><div className="aspect-[2/3] animate-pulse rounded-[14px] bg-[#171720]" /><div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-[#171720]" /></div>)}</div> : movies.length ? <div className="flex gap-4 overflow-x-auto pb-3 hide-scrollbar sm:gap-5">{movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}</div> : <p className="rounded-2xl border border-white/[.07] bg-white/[.025] px-5 py-8 text-sm text-[#9998a8]">Trending titles are unavailable right now. Try again in a moment.</p>}
    </section>
  );
}

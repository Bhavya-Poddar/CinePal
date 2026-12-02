import { useEffect, useState } from "react";
import { searchMovies } from "../services/MainServices";
import MovieCard from "../components/main/MovieCard";
import Navbar from "../components/main/Navbar";
import Recommendations from "../components/main/Recommendations";
export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setMovies([]);
        return;
      }

      try {
        setLoading(true);

        const results = await searchMovies(query);

        setMovies(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="cp-page">
      <Navbar />
      <main className="cp-shell pb-16 pt-28 sm:pt-32">
      <p className="cp-eyebrow mb-3">Find your next favorite</p>
      <h1 className="mb-3 text-3xl font-extrabold sm:text-5xl">Explore films</h1>
      <p className="mb-8 text-sm text-[#9998a8]">Search the TMDB movie library and follow a story wherever it takes you.</p>

      <input
        type="text"
        placeholder="Search any movie..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-10 w-full rounded-2xl border border-white/10 bg-white/[.04] px-5 py-4 text-base outline-none transition placeholder:text-[#777687] focus:border-violet-300/60 focus:bg-white/[.06] sm:text-lg"
      />

      {loading && (
        <p className="mb-6 text-sm text-violet-200">Searching the film library…</p>
      )}

      {!loading && query && movies.length === 0 && (
        <p className="rounded-2xl border border-white/[.07] bg-white/[.025] px-5 py-8 text-sm text-[#9998a8]">No films found. Try a different title.</p>
      )}

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
          />
        ))}
      </div>
      {!query && <section className="mt-16"><p className="cp-eyebrow mb-2">Picked for your taste</p><h2 className="mb-2 text-2xl font-bold">Your recommendations</h2><p className="mb-4 text-sm text-[#9998a8]">Film picks based on your favorite genres, actors, and movies.</p><Recommendations /></section>}
      </main>
    </div>
  );
}

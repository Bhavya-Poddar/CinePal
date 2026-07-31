import { useEffect, useState } from "react";
import { searchMovies } from "../services/MainServices";
import MovieCard from "../components/main/MovieCard";
import Navbar from "../components/main/Navbar"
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
    <div className="min-h-screen bg-black px-10 pt-32 text-white">
        <Navbar/>
      <h1 className="mb-8 text-5xl font-bold">
        Search Movies
      </h1>

      <input
        type="text"
        placeholder="Search any movie..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-10 w-full rounded-xl border border-white/10 bg-white/10 px-5 py-4 text-lg outline-none focus:border-[#9c3025]"
      />

      {loading && (
        <p className="mb-6 text-gray-400">
          Searching...
        </p>
      )}

      {!loading && query && movies.length === 0 && (
        <p className="text-gray-400">
          No movies found.
        </p>
      )}

      <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-6">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
          />
        ))}
      </div>
      <Recommendations />
    </div>
  );
}
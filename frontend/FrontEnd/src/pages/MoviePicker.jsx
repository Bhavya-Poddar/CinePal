import { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

export default function MoviePicker({
  open,
  onClose,
  onSelect,
}) {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    if (!query.trim()) {
      setMovies([]);
      return;
    }

    const timer = setTimeout(async () => {
      const res = await fetch(
        `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${query}`
      );

      const data = await res.json();
      setMovies(data.results || []);
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div className="w-full max-w-2xl rounded-2xl bg-zinc-900 p-6">

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">
            Attach Movie
          </h2>

          <button
            onClick={onClose}
            className="text-gray-400"
          >
            ✕
          </button>
        </div>

        <input
          placeholder="Search movie..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-5 w-full rounded-lg bg-black p-3 text-white outline-none"
        />

        <div className="max-h-[450px] space-y-3 overflow-y-auto">
          {movies.map((movie) => (
            <button
              key={movie.id}
              onClick={() => {
                onSelect({
                  id: movie.id,
                  title: movie.title,
                  poster: movie.poster_path,
                  releaseDate: movie.release_date,
                });

                onClose();
              }}
              className="flex w-full items-center gap-4 rounded-lg p-2 transition hover:bg-zinc-800"
            >
              <img
                src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                className="h-20 rounded"
              />

              <div className="text-left">
                <h3 className="font-semibold text-white">
                  {movie.title}
                </h3>

                <p className="text-sm text-gray-400">
                  {movie.release_date}
                </p>
              </div>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}
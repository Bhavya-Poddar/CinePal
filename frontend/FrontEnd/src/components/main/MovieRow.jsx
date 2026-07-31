import { useEffect, useState } from "react";
import MovieCard from "./MovieCard";
import { getTrendingMovies } from "../../services/MainServices";

export default function MovieRow() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    async function loadMovies() {
      const data = await getTrendingMovies();
      setMovies(data.results);
    }

    loadMovies();
  }, []);

  return (
    <section className="relative z-10 mt-20 px-10">
      <h2 className="mb-8 text-3xl font-bold text-white">
        Trending This Week
      </h2>

      <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide hide-scrollbar">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
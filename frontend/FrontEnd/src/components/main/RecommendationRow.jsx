import { useEffect, useState } from "react";
import MovieCard from "./MovieCard";
import { getMoviesByGenre } from "../../services/MainServices";

export default function RecommendationRow({ title, genreId }) {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    async function load() {
      const results = await getMoviesByGenre(genreId);
      setMovies(results);
    }

    load();
  }, [genreId]);

  return (
    <section className="mt-10 px-10">
      <h2 className="mb-6 text-3xl font-bold text-white">
        {title}
      </h2>

      <div className="flex gap-5 overflow-x-auto hide-scrollbar">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
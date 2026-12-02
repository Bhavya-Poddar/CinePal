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
    <section className="cp-shell mt-3 pb-8">
      <h2 className="mb-5 text-xl font-bold text-white md:text-2xl">{title}</h2>

      <div className="flex gap-4 overflow-x-auto pb-3 hide-scrollbar sm:gap-5">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}

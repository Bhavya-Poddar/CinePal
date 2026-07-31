import { useEffect, useState } from "react";
import MovieCard from "./MovieCard";
import { getCurrentUser } from "../../services/userService";
import { getSimilarMovies } from "../../services/MainServices";

export default function BecauseYouLiked() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    async function loadRecommendations() {
      try {
        const user = await getCurrentUser();

        const favourites = user.favouriteMovies || [];

        const requests = favourites.map((id) =>
          getSimilarMovies(id)
        );

        const responses = await Promise.all(requests);

        let merged = responses.flat();

        merged = merged.filter(
          (movie, index, self) =>
            index === self.findIndex((m) => m.id === movie.id)
        );

        merged.sort(() => Math.random() - 0.5);

        setMovies(merged.slice(0, 20));
      } catch (err) {
        console.error(err);
      }
    }

    loadRecommendations();
  }, []);

  return (
    <section className="mt-12 px-10">
      <h2 className="mb-6 text-3xl font-bold text-white">
        🎬 Because You Liked...
      </h2>

      <div className="flex gap-5 overflow-x-auto hide-scrollbar">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
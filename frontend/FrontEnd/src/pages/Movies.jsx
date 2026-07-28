import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { discoverMoviesByGenre } from "../services/tmdbServices";
import { genreMap } from "../utils/genreMap";

export default function Movies() {
  const navigate = useNavigate();
  const location = useLocation();

  const { genres = [] } = location.state || {};

  const [genreMovies, setGenreMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  const genreIds = genres.map((genre) => genreMap[genre]);

  useEffect(() => {
    async function loadMovies() {
      setLoading(true);

      const data = [];

      for (const genre of genres) {
        const genreId = genreMap[genre];

        if (!genreId) continue;

        try {
          const movies = await discoverMoviesByGenre(genreId);

          data.push({
            genre,
            movies,
          });
        } catch (err) {
          console.error(`Error is  loading ${genre} movies`, err);
        }
      }

      setGenreMovies(data);
      setLoading(false);
    }

    if (genres.length > 0) {
      loadMovies();
    } else {
      setLoading(false);
    }
  }, [genres]);

  console.log("Selected Genres:", genres);
  console.log("Genre IDs:", genreIds);
  console.log("Fetched Movies:", genreMovies);

  return (
    <section className="min-h-screen bg-[#f8f5ef] py-14">
      <div className="mx-auto max-w-6xl px-8">

        <button
          onClick={() => navigate(-1)}
          className="mb-6 font-semibold text-[#9c3025] transition hover:-translate-x-1"
        >
          ← Back
        </button>

        <div className="rounded-[32px] border border-black/10 bg-white/90 p-10 shadow-2xl">

          <h1 className="text-4xl font-bold text-[#171717]">
            Choose Your Favorite Movies
          </h1>

          <p className="mt-3 text-lg text-[#6d675f]">
            We've selected movies based on your favorite genres.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {genres.map((genre) => (
              <span
                key={genre}
                className="rounded-full bg-[#9c3025] px-4 py-2 text-sm font-semibold text-white"
              >
                {genre}
              </span>
            ))}
          </div>

        </div>

        {loading ? (
          <div className="mt-12 text-center">
            <h2 className="text-2xl font-bold text-[#9c3025]">
              Loading movies...
            </h2>
          </div>
        ) : (
          <div className="mt-12">

            {genreMovies.map((section) => (

              <div
                key={section.genre}
                className="mb-12 rounded-3xl bg-white p-8 shadow"
              >

                <h2 className="text-3xl font-bold text-[#171717]">
                  Because you like {section.genre}
                </h2>

                <p className="mt-2 text-gray-500">
                  {section.movies.length} movies found
                </p>

              </div>

            ))}

          </div>
        )}

      </div>
    </section>
  );
}
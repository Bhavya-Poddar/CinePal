import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  discoverMoviesByGenre,
  searchMovies,
} from "../services/tmdbServices";

import { genreMap } from "../data/genreMap";

import MovieCard from "../components/movie prefrence/MovieCard";
import SearchBar from "../components/movie prefrence/SearchBar";
import SelectedMovies from "../components/movie prefrence/SelectedMovies";
import LoadingSpinner from "../components/movie prefrence/LoadingSpinner";
import bg from "../assets/cinepal.jpg";


export default function Movies() {
  const navigate = useNavigate();
  const location = useLocation();

  const { genres = [] } = location.state || {};

  const [genreMovies, setGenreMovies] = useState([]);
  const [selectedMovies, setSelectedMovies] = useState([]);

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  const toggleMovie = (movie) => {
    const exists = selectedMovies.find((m) => m.id === movie.id);

    if (exists) {
      setSelectedMovies((prev) =>
        prev.filter((m) => m.id !== movie.id)
      );
    } else {
      setSelectedMovies((prev) => [...prev, movie]);
    }
  };

  useEffect(() => {
    async function loadMovies() {
      setLoading(true);

      const sections = [];

      for (const genre of genres) {
        const genreId = genreMap[genre];

        if (!genreId) continue;

        try {
          const movies = await discoverMoviesByGenre(genreId);

          sections.push({
            genre,
            movies: movies || [],
          });
        } catch (err) {
          console.error(`Error loading ${genre} movies`, err);
        }
      }

      setGenreMovies(sections);
      setLoading(false);
    }

    if (genres.length) {
      loadMovies();
    } else {
      setLoading(false);
    }
  }, [genres]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      setSearchLoading(true);

      try {
        const movies = await searchMovies(query);
        console.log("Search returned:", movies);
        setSearchResults(movies || []);
      } catch (err) {
        console.error("Search error:", err);
      }

      setSearchLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <section className="relative min-h-screen overflow-hidden bg-black pb-36">

      {/* curtain background image */}
      <img
        src={bg}
        alt="cinema background"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />

      {/* dark overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* dot grid */}
      <div className="fixed inset-0 opacity-[0.07] pointer-events-none [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />

      <div className="relative mx-auto max-w-7xl px-8 py-10">

        <button
          onClick={() => navigate(-1)}
          className="mb-6 font-semibold text-white/80 transition hover:-translate-x-1 hover:text-white"
        >
          ← Back
        </button>

        <div className="rounded-[32px] border border-white/10 bg-white/10 p-10 shadow-2xl backdrop-blur-md">

          <h1 className="text-4xl font-bold text-white">
            Choose Your Favorite Movies
          </h1>

          <p className="mt-3 text-lg text-white/60">
            Pick at least 5 movies you love.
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

          <SearchBar
            query={query}
            setQuery={setQuery}
            loading={searchLoading}
          />

          <SelectedMovies
            selectedMovies={selectedMovies}
            toggleMovie={toggleMovie}
          />

        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {query && (
              <div className="mt-12">
                <h2 className="mb-6 text-3xl font-bold text-white">
                  Search Results
                </h2>

                {searchResults.length === 0 ? (
                  <p className="text-white/50">
                    No movies found.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-5">
                    {searchResults.map((movie) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        selected={selectedMovies.some(
                          (m) => m.id === movie.id
                        )}
                        onClick={() => toggleMovie(movie)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {genreMovies.map((section) => (
              <div
                key={section.genre}
                className="mt-14"
              >
                <h2 className="mb-6 text-3xl font-bold text-white">
                  Because you like {section.genre}
                </h2>

                <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-5">
                  {section.movies.slice(0, 10).map((movie) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      selected={selectedMovies.some(
                        (m) => m.id === movie.id
                      )}
                      onClick={() => toggleMovie(movie)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

      </div>

      {/* sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-black/70 p-5 shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <p className="font-semibold text-white">
            {selectedMovies.length} / 5 Movies Selected
          </p>

          <button
            disabled={selectedMovies.length < 5}
            onClick={() =>
              navigate("/actors", {
                state: {
                  genres,
                  movies: selectedMovies,
                },
              })
            }
            className="rounded-xl bg-[#9c3025] px-8 py-4 text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Continue →
          </button>
        </div>
      </div>

    </section>
  );
}

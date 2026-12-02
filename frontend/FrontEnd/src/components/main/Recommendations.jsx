import { useEffect, useState } from "react";
import { getCurrentUser } from "../../services/userService";
import { genreMap } from "../../data/genreMap";
import RecommendationRow from "./RecommendationRow";

const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE = "https://api.themoviedb.org/3";

// Fetch movies similar to a given movie ID
async function fetchSimilarMovies(movieId) {
  try {
    const res = await fetch(
      `${BASE}/movie/${movieId}/similar?api_key=${TMDB_KEY}&language=en-US&page=1`
    );
    const data = await res.json();
    return data.results || [];
  } catch {
    return [];
  }
}

// Fetch movies featuring a given actor ID
async function fetchMoviesByActor(actorId) {
  try {
    const res = await fetch(
      `${BASE}/discover/movie?api_key=${TMDB_KEY}&with_cast=${actorId}&sort_by=popularity.desc&page=1`
    );
    const data = await res.json();
    return data.results || [];
  } catch {
    return [];
  }
}

// Search actor by name to get their TMDB ID
async function fetchActorId(actorName) {
  try {
    const res = await fetch(
      `${BASE}/search/person?api_key=${TMDB_KEY}&query=${encodeURIComponent(actorName)}&page=1`
    );
    const data = await res.json();
    return data.results?.[0]?.id || null;
  } catch {
    return null;
  }
}

// Search movie by name to get their TMDB ID
async function fetchMovieId(movieTitle) {
  try {
    const res = await fetch(
      `${BASE}/search/movie?api_key=${TMDB_KEY}&query=${encodeURIComponent(movieTitle)}&page=1`
    );
    const data = await res.json();
    return data.results?.[0]?.id || null;
  } catch {
    return null;
  }
}

export default function Recommendations() {
  const [genres, setGenres] = useState([]);
  const [actorRows, setActorRows] = useState([]);   // [{ name, movies }]
  const [movieRows, setMovieRows] = useState([]);   // [{ title, movies }]
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRecommendations() {
      try {
        const user = await getCurrentUser();

        console.log("USER:", user);
        console.log("FAV GENRES:", user.favouriteGenres);

        // 1 — Genres (existing)
        setGenres(user.favouriteGenres || []);

        // 2 — Fav Actors → fetch movies by each actor
        const actorNames = user.favouriteActors || [];
        const actorResults = await Promise.all(
          actorNames.slice(0, 4).map(async (name) => {
            const id = await fetchActorId(name);
            if (!id) return null;
            const movies = await fetchMoviesByActor(id);
            return { name, movies: movies.slice(0, 10) };
          })
        );
        setActorRows(actorResults.filter(Boolean));

        // 3 — Fav Movies → fetch similar movies for each
        const movieTitles = user.favouriteMovies || [];
        const movieResults = await Promise.all(
          movieTitles.slice(0, 4).map(async (title) => {
            const id = await fetchMovieId(title);
            if (!id) return null;
            const movies = await fetchSimilarMovies(id);
            return { title, movies: movies.slice(0, 10) };
          })
        );
        setMovieRows(movieResults.filter(Boolean));

      } catch (error) {
        console.error("Error loading recommendations:", error);
      } finally {
        setLoading(false);
      }
    }

    loadRecommendations();
  }, []);

  if (loading) {
    return <div className="cp-shell flex items-center gap-3 py-12 text-sm text-[#9998a8]"><div className="h-5 w-5 animate-spin rounded-full border-2 border-white/15 border-t-violet-300" />Finding films for your taste…</div>;
  }

  return (
    <div className="flex flex-col gap-10">

      {/* Genre based rows */}
      {genres.map((genre) => (
        <RecommendationRow
          key={`genre-${genre}`}
          title={`${genre} Picks`}
          genreId={genreMap[genre]}
        />
      ))}

      {/* Actor based rows */}
      {actorRows.map(({ name, movies }) => (
        <RecommendationRow
          key={`actor-${name}`}
          title={`Because you like ${name}`}
          movies={movies}
        />
      ))}

      {/* Similar to fav movies rows */}
      {movieRows.map(({ title, movies }) => (
        <RecommendationRow
          key={`movie-${title}`}
          title={`Because you watched ${title}`}
          movies={movies}
        />
      ))}

    </div>
  );
}

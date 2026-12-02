import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import MovieCard from "../components/main/MovieCard";
import {
  getMovieCredits,
  getMovieVideos,
  getSimilarMovies,
} from "../services/MainServices";
import {
  getCurrentUser,
  addToWatchlist,
  removeFromWatchlist,
} from "../services/userService";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

export default function MoviePage() {
  const { id } = useParams();

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    async function fetchMovie() {
      try {
        // Movie Details
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/movie/${id}`,
          {
            params: {
              api_key: API_KEY,
            },
          }
        );

        setMovie(data);

        // Check Watchlist
        const user = await getCurrentUser();
        setIsSaved(user.watchlist?.includes(data.id.toString()));

        // Cast
        const credits = await getMovieCredits(id);
        setCast(credits.slice(0, 10));

        // Trailer
        const videos = await getMovieVideos(id);

        const officialTrailer = videos.find(
          (video) =>
            video.site === "YouTube" &&
            video.type === "Trailer"
        );

        setTrailer(officialTrailer);

        // Similar Movies
        const similar = await getSimilarMovies(id);
        setSimilarMovies(similar.slice(0, 12));
      } catch (error) {
        console.error(error);
      }
    }

    fetchMovie();
  }, [id]);

  async function handleWatchlist() {
    try {
      if (isSaved) {
        await removeFromWatchlist(movie.id);
        setIsSaved(false);
      } else {
        await addToWatchlist(movie.id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  }

  if (!movie) {
    return (
      <div className="flex h-screen items-center justify-center gap-3 bg-[#09090d] text-sm text-[#aaa8b8]">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/15 border-t-violet-300" />Loading film details…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090d] text-white">
      {/* Backdrop */}
      <img
        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
        alt={movie.title}
        className="h-[38vh] min-h-[260px] max-h-[560px] w-full object-cover object-center opacity-90 sm:h-[52vh]"
      />

      {/* Content */}
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        {/* Title */}
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{movie.title}</h1>

        {/* Rating */}
        <p className="mt-3 text-gray-400">
          ⭐ {movie.vote_average.toFixed(1)} • {movie.release_date}
        </p>

        {/* Genres */}
        <div className="mt-4 flex flex-wrap gap-2">
          {movie.genres.map((genre) => (
            <span
              key={genre.id}
              className="rounded-full border border-violet-300/20 bg-violet-300/[.08] px-4 py-1 text-sm text-violet-100"
            >
              {genre.name}
            </span>
          ))}
        </div>

        {/* Overview */}
        <p className="mt-8 max-w-3xl text-lg leading-8 text-gray-300">
          {movie.overview}
        </p>

        {/* Buttons */}
        <div className="mt-8 flex gap-4">
          {trailer && (
            <a
              href={`https://www.youtube.com/watch?v=${trailer.key}`}
              target="_blank"
              rel="noreferrer"
              className="cp-primary inline-flex items-center px-6 py-3"
            >
              ▶ Watch Trailer
            </a>
          )}

          <button
            onClick={handleWatchlist}
            className={`rounded-xl border px-6 py-3 font-semibold transition ${
              isSaved
                ? "border-emerald-300/20 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/20"
                : "border-white/15 bg-white/[.05] text-white hover:bg-white/[.09]"
            }`}
          >
            {isSaved ? "In Watchlist" :" Add to Watchlist"}
          </button>
        </div>

        {/* Cast */}
        <h2 className="mt-14 mb-6 text-3xl font-bold">
          Cast
        </h2>

        <div className="flex gap-5 overflow-x-auto hide-scrollbar">
          {cast.map((actor) => (
            <div
              key={actor.id}
              className="w-32 flex-shrink-0"
            >
              {actor.profile_path ? <img src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`} alt={actor.name} className="h-44 w-full rounded-xl bg-[#171720] object-cover" /> : <div className="flex h-44 w-full items-center justify-center rounded-xl bg-[#171720] text-xs text-[#777687]">No photo</div>}

              <p className="mt-2 text-center text-sm font-semibold">
                {actor.name}
              </p>

              <p className="text-center text-xs text-gray-400">
                {actor.character}
              </p>
            </div>
          ))}
        </div>

        {/* Similar Movies */}
        <h2 className="mt-14 mb-6 text-3xl font-bold">
          You May Also Like
        </h2>

        <div className="flex gap-5 overflow-x-auto hide-scrollbar">
          {similarMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

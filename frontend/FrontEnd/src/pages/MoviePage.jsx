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
      <div className="flex h-screen items-center justify-center bg-black text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Backdrop */}
      <img
        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
        alt={movie.title}
        className="w-full max-h-[60vh] object-contain"
      />

      {/* Content */}
      <div className="mx-auto max-w-6xl px-8 py-8">
        {/* Title */}
        <h1 className="text-5xl font-bold">{movie.title}</h1>

        {/* Rating */}
        <p className="mt-3 text-gray-400">
          ⭐ {movie.vote_average.toFixed(1)} • {movie.release_date}
        </p>

        {/* Genres */}
        <div className="mt-4 flex flex-wrap gap-2">
          {movie.genres.map((genre) => (
            <span
              key={genre.id}
              className="rounded-full bg-red-600 px-4 py-1 text-sm"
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
              className="rounded-lg bg-red-600 px-6 py-3 font-semibold transition hover:bg-red-700"
            >
              ▶ Watch Trailer
            </a>
          )}

          <button
            onClick={handleWatchlist}
            className={`rounded-lg px-6 py-3 font-semibold transition ${
              isSaved
                ? "bg-green-600 hover:bg-green-700"
                : "bg-white text-black hover:bg-gray-200"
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
              <img
                src={
                  actor.profile_path
                    ? `https://image.tmdb.org/t/p/w185${actor.profile_path}`
                    : "https://placehold.co/185x278?text=No+Image"
                }
                alt={actor.name}
                className="h-44 w-full rounded-xl object-cover"
              />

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
import { useEffect, useState } from "react";
import axios from "axios";
import MovieCard from "../components/main/MovieCard";
import { getWatchlist } from "../services/userService";
import Navbar from "../components/main/Navbar"

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

export default function Watchlist() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWatchlist() {
      try {
        const ids = await getWatchlist();

        if (!ids.length) {
          setMovies([]);
          setLoading(false);
          return;
        }

        const requests = ids.map((id) =>
          axios.get(`https://api.themoviedb.org/3/movie/${id}`, {
            params: {
              api_key: API_KEY,
            },
          })
        );

        const responses = await Promise.all(requests);

        setMovies(responses.map((res) => res.data));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadWatchlist();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black text-white">
        Loading...
      </div>
    );
  }

  return (
    
      <div className="cp-page">
        <Navbar />
        <main className="cp-shell pb-16 pt-28 sm:pt-32">
      <p className="cp-eyebrow mb-3">Your personal collection</p>
      <h1 className="mb-3 text-3xl font-extrabold sm:text-5xl">My watchlist</h1>
      <p className="mb-9 text-sm text-[#9998a8]">All the stories you’re saving for later.</p>

      {movies.length === 0 ? (
        <div className="rounded-2xl border border-white/[.07] bg-white/[.025] px-6 py-10 text-center"><p className="text-base font-semibold text-white">Your watchlist is ready for a first pick.</p><p className="mt-2 text-sm text-[#9998a8]">Explore films and save the ones you want to see.</p></div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
        </main>
    </div>
  );
}

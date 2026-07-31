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
    
    <div className="min-h-screen bg-black px-10 py-10 text-white">
        <Navbar />
      <h1 className="mb-8 text-5xl font-bold pt-25">
         My Watchlist
      </h1>

      {movies.length === 0 ? (
        <p className="text-xl text-gray-400">
          Your watchlist is empty.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
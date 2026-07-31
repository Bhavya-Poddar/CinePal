import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function MovieCard({ movie }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/movie/${movie.id}`)}
      className="group w-52 flex-shrink-0 cursor-pointer transition duration-300 hover:scale-105"
    >
      <img
        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
        alt={movie.title}
        className="h-80 w-full rounded-xl object-cover"
      />

      <div className="mt-3">
        <h3 className="truncate font-semibold text-white">
          {movie.title}
        </h3>

        <div className="mt-1 flex items-center gap-2 text-sm text-gray-400">
          <Star size={15} className="fill-yellow-400 text-yellow-400" />
          {movie.vote_average.toFixed(1)}
        </div>
      </div>
    </div>
  );
}
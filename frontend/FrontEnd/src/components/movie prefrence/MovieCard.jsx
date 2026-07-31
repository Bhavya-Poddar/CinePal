import React from "react";

export default function MovieCard({
  movie,
  selected,
  onClick,
}) {
  const image = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "https://placehold.co/500x750?text=No+Image";

  return (
    <div
      onClick={onClick}
      className={`
        group
        cursor-pointer
        overflow-hidden
        rounded-2xl
        bg-white
        shadow-md
        transition-all
        duration-300
        hover:-translate-y-2
        hover:shadow-2xl
        ${
          selected
            ? "ring-4 ring-[#9c3025]"
            : ""
        }
      `}
    >
      <div className="relative">

        <img
          src={image}
          alt={movie.title}
          className="aspect-[2/3] w-full object-cover"
        />

        {selected && (
          <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#9c3025] text-white shadow-lg">
            ✓
          </div>
        )}

      </div>

      <div className="p-4">

        <h3 className="truncate text-lg font-bold text-[#171717]">
          {movie.title}
        </h3>

        <div className="mt-2 flex items-center justify-between text-sm text-gray-600">

          <span>
            ⭐ {movie.vote_average?.toFixed(1)}
          </span>

          <span>
            {movie.release_date
              ? movie.release_date.slice(0, 4)
              : "----"}
          </span>

        </div>

      </div>
    </div>
  );
}
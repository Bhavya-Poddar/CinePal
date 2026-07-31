import React from "react";

export default function ActorCard({
  actor,
  selected,
  onClick,
}) {
  const image = actor.profile_path
    ? `https://image.tmdb.org/t/p/w500${actor.profile_path}`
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
          alt={actor.name}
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
          {actor.name}
        </h3>

        <p className="mt-2 text-sm text-gray-600">
          {actor.known_for_department || "Actor"}
        </p>

        {actor.popularity && (
          <p className="mt-2 text-sm text-[#9c3025]">
            ⭐ {actor.popularity.toFixed(1)}
          </p>
        )}
      </div>
    </div>
  );
}
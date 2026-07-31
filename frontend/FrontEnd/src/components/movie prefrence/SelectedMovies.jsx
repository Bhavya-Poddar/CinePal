import React from "react";

export default function SelectedMovies({
  selectedMovies,
  toggleMovie,
}) {
  return (
    <div className="mt-8">

      <div className="mb-4 flex items-center justify-between">

        <h2 className="text-2xl font-bold text-[#171717]">
          Selected Movies
        </h2>

        <span
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            selectedMovies.length >= 5
              ? "bg-green-100 text-green-700"
              : "bg-[#9c3025]/10 text-[#9c3025]"
          }`}
        >
          {selectedMovies.length} / 5 Selected
        </span>

      </div>

      {selectedMovies.length === 0 ? (

        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">

          <p className="text-gray-500">
            Search or choose movies below.
          </p>

        </div>

      ) : (

        <div className="flex flex-wrap gap-3">

          {selectedMovies.map((movie) => (

            <button
              key={movie.id}
              onClick={() => toggleMovie(movie)}
              className="
                flex
                items-center
                gap-2
                rounded-full
                bg-[#9c3025]
                px-5
                py-3
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-[#82271d]
              "
            >
              <span className="truncate max-w-[180px]">
                {movie.title}
              </span>

              <span className="text-base">
                ✕
              </span>

            </button>

          ))}

        </div>

      )}

    </div>
  );
}
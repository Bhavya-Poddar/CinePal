import React from "react";

export default function SearchBar({
  query,
  setQuery,
  loading,
}) {
  return (
    <div className="mt-10">

      <div className="relative">

        {/* Search Icon */}
        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl text-gray-400">
          🔍
        </span>

        <input
          type="text"
          placeholder="Search your favorite movies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="
            w-full
            rounded-2xl
            border
            border-gray-300
            bg-white
            py-4
            pl-14
            pr-14
            text-lg
            outline-none
            transition
            focus:border-[#9c3025]
            focus:ring-4
            focus:ring-[#9c3025]/20
          "
        />

        {/* Loading Spinner */}
        {loading && (
          <div className="absolute right-5 top-1/2 -translate-y-1/2">

            <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-[#9c3025]" />

          </div>
        )}

        {/* Clear Button */}
        {!loading && query && (
          <button
            onClick={() => setQuery("")}
            className="
              absolute
              right-5
              top-1/2
              -translate-y-1/2
              text-xl
              text-gray-400
              transition
              hover:text-[#9c3025]
            "
          >
            ✕
          </button>
        )}

      </div>

      <p className="mt-3 text-sm text-gray-500">
        Search any movie from TMDB or pick from the recommendations below.
      </p>

    </div>
  );
}
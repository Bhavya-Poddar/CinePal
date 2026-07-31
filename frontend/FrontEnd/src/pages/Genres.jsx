import { useState } from "react";
import { useNavigate } from "react-router-dom";
import bg from "../assets/cinepal.jpg";

const genreData = [
  { name: "Action", movie: "Mad Max: Fury Road", image: "https://image.tmdb.org/t/p/w200/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg" },
  { name: "Adventure", movie: "Indiana Jones", image: "https://image.tmdb.org/t/p/w200/ceG9VzoRAVGwivFU403Wc3AHRys.jpg" },
  { name: "Animation", movie: "Spirited Away", image: "https://image.tmdb.org/t/p/w200/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg" },
  { name: "Comedy", movie: "The Grand Budapest Hotel", image: "https://image.tmdb.org/t/p/w200/nX5XotM9yprCKarRH4fzOq1VM1J.jpg" },
  { name: "Crime", movie: "Pulp Fiction", image: "https://image.tmdb.org/t/p/w200/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg" },
  { name: "Documentary", movie: "Free Solo", image: "https://image.tmdb.org/t/p/w200/rOBRMBbKjzCkfoQHFMjBNnFAJGt.jpg" },
  { name: "Drama", movie: "The Shawshank Redemption", image: "https://image.tmdb.org/t/p/w200/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg" },
  { name: "Fantasy", movie: "Lord of the Rings", image: "https://image.tmdb.org/t/p/w200/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg" },
  { name: "Horror", movie: "The Shining", image: "https://image.tmdb.org/t/p/w200/xazWoLealQwEgqZ89MLZklLZD3k.jpg" },
  { name: "Mystery", movie: "Knives Out", image: "https://image.tmdb.org/t/p/w200/pThyQovXQrw2m0s9x82twj48Jq4.jpg" },
  { name: "Romance", movie: "La La Land", image: "https://image.tmdb.org/t/p/w200/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg" },
  { name: "Sci-Fi", movie: "Interstellar", image: "https://image.tmdb.org/t/p/w200/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg" },
  { name: "Thriller", movie: "Se7en", image: "https://image.tmdb.org/t/p/w200/69Sns8WoET6CfaYlIkHbla4l7nC.jpg" },
  { name: "War", movie: "Saving Private Ryan", image: "https://image.tmdb.org/t/p/w200/uqx37cS8cpHg8U35f9U5IBlrCV3.jpg" },
  { name: "Music", movie: "Whiplash", image: "https://image.tmdb.org/t/p/w200/7fn624j5lj3xTme2SgiLCeuedmO.jpg" },
  { name: "History", movie: "Schindler's List", image: "https://image.tmdb.org/t/p/w200/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg" },
  { name: "Family", movie: "The Lion King", image: "https://image.tmdb.org/t/p/w200/sKCr78MXSuS2SE63AJFbFfSHlkb.jpg" },
  { name: "Western", movie: "The Good the Bad and the Ugly", image: "https://image.tmdb.org/t/p/w200/bX2xnavhMYjWDoZp1VM6VnU1xwe.jpg" },
];

export default function Preferences() {
  const navigate = useNavigate();
  const [selectedGenres, setSelectedGenres] = useState([]);

  const toggleGenre = (genre) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-black">

      {/* curtain background image */}
      <img
        src={bg}
        alt="cinema background"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />

      {/* dark overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* dot grid */}
      <div className="fixed inset-0 opacity-[0.07] pointer-events-none [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />

      <div className="relative mx-auto max-w-6xl px-8 py-10">

        <button
          onClick={() => navigate(-1)}
          className="font-semibold text-white/80 transition hover:-translate-x-1 hover:text-white"
        >
          ← Back
        </button>

        <p className="mt-8 text-sm font-bold tracking-[0.35em] text-[#9c3025]">
          STEP 1 OF 3
        </p>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-1/3 rounded-full bg-[#9c3025]" />
        </div>

        <h1 className="mt-8 font-serif text-5xl font-bold text-white">
          What kind of films move you?
        </h1>

        <p className="mt-3 text-lg text-white/60">
          Pick at least 3 genres. We'll use these to find your perfect CinePal.
        </p>

        {/* SMALL GENRE CARDS GRID */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {genreData.map((genre) => {
            const selected = selectedGenres.includes(genre.name);

            return (
              <div
                key={genre.name}
                onClick={() => toggleGenre(genre.name)}
                className={`group relative cursor-pointer overflow-hidden rounded-[32px] transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl ${
                  selected
                    ? "ring-[3px] ring-[#9c3025] shadow-lg"
                    : "border border-white/10 shadow-sm"
                }`}
              >
                {/* poster image */}
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={genre.image}
                    alt={genre.movie}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    onError={(e) => {
                      e.target.src = `https://placehold.co/200x300/1a1a1a/ffffff?text=${genre.name}`;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

                  {selected && (
                    <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#9c3025] text-xs font-bold text-white shadow">
                      ✓
                    </div>
                  )}
                </div>

                {/* genre label */}
                <div className={`px-3 py-2 transition-colors ${selected ? "bg-[#9c3025]" : "bg-white/10 backdrop-blur-sm"}`}>
                  <p className={`text-xs font-bold tracking-wide truncate ${selected ? "text-white" : "text-white"}`}>
                    {genre.name}
                  </p>
                  <p className={`text-[10px] truncate mt-0.5 ${selected ? "text-white/70" : "text-white/50"}`}>
                    {genre.movie}
                  </p>
                </div>

              </div>
            );
          })}
        </div>

        {/* selected tags */}
        {selectedGenres.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {selectedGenres.map((genre) => (
              <button
                key={genre}
                onClick={() => toggleGenre(genre)}
                className="rounded-full bg-[#9c3025] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#84281e]"
              >
                ✓ {genre} ×
              </button>
            ))}
          </div>
        )}

        {/* sticky bottom bar */}
        <div className="sticky bottom-6 mt-12">
          <div className="flex items-center justify-between rounded-[28px] border border-white/10 bg-black/60 px-8 py-6 shadow-[0_15px_50px_rgba(0,0,0,0.4)] backdrop-blur-xl">

            <div>
              <p className="text-sm font-medium text-white/50">Selected</p>
              <h2 className="mt-1 text-3xl font-bold text-white">
                {selectedGenres.length}
                <span className="text-lg font-normal text-white/40"> / 3 min</span>
              </h2>
              {selectedGenres.length < 3 && (
                <p className="mt-1 text-sm text-white/40">
                  Pick {3 - selectedGenres.length} more to continue
                </p>
              )}
            </div>

            <button
              disabled={selectedGenres.length < 3}
              onClick={() => navigate("/movies", { state: { genres: selectedGenres } })}
              className={`rounded-2xl px-10 py-4 text-base font-bold tracking-wide transition-all duration-300 ${
                selectedGenres.length >= 3
                  ? "bg-[#9c3025] text-white hover:-translate-y-1 hover:bg-[#84281e] hover:shadow-2xl"
                  : "cursor-not-allowed bg-white/10 text-white/30"
              }`}
            >
              {selectedGenres.length >= 3 ? "Continue →" : "Select More"}
            </button>

          </div>
        </div>

      </div>
    </section>
  );
}

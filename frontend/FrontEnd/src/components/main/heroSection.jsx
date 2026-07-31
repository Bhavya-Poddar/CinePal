import { useNavigate } from "react-router-dom";

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="relative z-10 flex items-center pt-40 pb-10">
      <div className="mx-auto w-full max-w-7xl px-8">

        <div className="max-w-3xl">

          <p className="mb-4 text-lg font-semibold uppercase tracking-[0.3em] text-[#9c3025]">
            Welcome Back
          </p>

          <h1 className="text-6xl font-black leading-tight text-white md:text-7xl">
            Discover movies
            <br />
            you'll actually
            <span className="text-[#9c3025]"> love.</span>
          </h1>

          <p className="mt-8 max-w-2xl text-lg leading-8 text-white/70">
            Based on your favourite genres, actors and movies,
            CinePal finds recommendations tailored just for you
            and connects you with people who share your taste.
          </p>

          <div className="mt-10 flex gap-4">

            <button
              onClick={() => navigate("/discover")}
              className="rounded-xl bg-[#9c3025] px-8 py-4 font-semibold text-white transition hover:-translate-y-1 hover:bg-[#84281e]"
            >
              Explore Movies →
            </button>

            <button
              onClick={() => navigate("/matches")}
              className="rounded-xl border border-white/20 bg-white/10 px-8 py-4 font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              Find Matches
            </button>

          </div>

        </div>

      </div>
    </section>
  );
}
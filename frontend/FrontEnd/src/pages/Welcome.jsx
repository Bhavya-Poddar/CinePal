import { useNavigate } from "react-router-dom";
import bg from "../assets/cinepal.jpg";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen overflow-hidden bg-black">

      {/* curtain background image */}
      <img
        src={bg}
        alt="cinema background"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
      />

      {/* dark overlay */}
      <div className="absolute inset-0 bg-[#09090d]/70" />

      {/* dot grid */}
      <div className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(#c4b5fd_0.7px,transparent_0.7px)] [background-size:24px_24px]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_15%,rgba(129,140,248,0.12),transparent_45%)]" />

      <div className="absolute -left-40 top-16 h-72 w-72 rounded-full bg-violet-300 opacity-10 blur-[120px]" />
      <div className="absolute -right-40 bottom-16 h-72 w-72 rounded-full bg-indigo-300 opacity-10 blur-[120px]" />

      {/* top left logo */}
      <div className="absolute left-8 top-8 z-20">
        <h2 className="font-serif text-3xl font-bold tracking-wide text-white">
          🎬 CinePal
        </h2>
        <p className="mt-1 text-sm text-white/60">
          Find your movie people
        </p>
      </div>

      {/* top right badge */}
      <div className="absolute right-8 top-8 z-20 rounded-full border border-white/10 bg-white/10 px-6 py-3 shadow-xl backdrop-blur-md">
        <p className="text-[11px] font-bold tracking-[0.35em] text-violet-300">
          WELCOME
        </p>
      </div>

      {/* centered wide card — fits in one screen */}
      <div className="relative z-20 mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4 py-24 sm:px-8">

        <div className="w-full rounded-[28px] border border-white/10 bg-[#111117]/95 px-6 py-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:px-10 sm:py-10">

          {/* top row — emoji + heading side by side */}
          <div className="flex items-center gap-5 sm:gap-8">

            <div className="text-6xl">🎬</div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.45em] text-violet-300">
                YOUR MOVIE JOURNEY STARTS HERE
              </p>
              <h1 className="mt-2 text-3xl font-extrabold leading-tight text-white sm:text-[44px]">
                Welcome to CinePal
              </h1>
              <p className="mt-3 text-base leading-7 text-[#aaa8b8]">
                Movies are better when shared. We'll personalize your experience,
                recommend films you'll love, and help you meet people who enjoy the same stories.
              </p>
            </div>

          </div>

          <div className="my-8 h-px w-full bg-white/10" />

          {/* features — 2x2 grid so it fits without scrolling */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">

            <div className="flex items-center gap-4 rounded-2xl border border-white/[.08] bg-white/[.035] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7660c9] text-lg text-white">
                🎯
              </div>
              <div>
                <h3 className="font-semibold text-white">Personalized Recommendations</h3>
                <p className="text-sm text-[#9998a8]">Discover movies tailored to your unique taste.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/[.08] bg-white/[.035] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7660c9] text-lg text-white">
                🤝
              </div>
              <div>
                <h3 className="font-semibold text-white">Find Movie Buddies</h3>
                <p className="text-sm text-[#9998a8]">Connect with people who love the same genres and films.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/[.08] bg-white/[.035] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7660c9] text-lg text-white">
                💬
              </div>
              <div>
                <h3 className="font-semibold text-white">Chat & Discuss</h3>
                <p className="text-sm text-[#9998a8]">Talk about movies, reviews and hidden gems together.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/[.08] bg-white/[.035] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7660c9] text-lg text-white">
                ⭐
              </div>
              <div>
                <h3 className="font-semibold text-white">Build Your Taste Profile</h3>
                <p className="text-sm text-[#9998a8]">Just a few quick questions and we'll personalize everything.</p>
              </div>
            </div>

          </div>

          {/* quick setup + button row */}
          <div className="mt-8 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:gap-6">

            <div className="flex-1 rounded-2xl border border-violet-300/15 bg-violet-300/[.04] p-5">
              <p className="text-xs font-bold tracking-[0.3em] text-violet-300">QUICK SETUP</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-1/5 rounded-full bg-[#7660c9]" />
              </div>
              <div className="mt-2 flex justify-between text-sm text-[#9998a8]">
                <span>5 easy steps</span>
                <span>≈ 30 sec</span>
              </div>
            </div>

            <button
              onClick={() => navigate("/main")}
              className="shrink-0 rounded-xl bg-[#7660c9] px-8 py-4 text-base sm:px-12 sm:py-5 sm:text-lg font-semibold tracking-wide text-white transition duration-300 hover:-translate-y-1 hover:bg-[#8570d8] hover:shadow-2xl"
            >
              Let's Begin →
            </button>

          </div>

        </div>
      </div>
    </section>
  );
};

export default Welcome;

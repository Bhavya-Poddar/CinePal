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
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />

      {/* dark overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* dot grid */}
      <div className="absolute inset-0 opacity-[0.10] [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_65%)]" />

      <div className="absolute -left-40 top-16 h-72 w-72 rounded-full bg-[#ffd8c8] opacity-10 blur-[120px]" />
      <div className="absolute -right-40 bottom-16 h-72 w-72 rounded-full bg-[#f8d9ca] opacity-10 blur-[120px]" />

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
        <p className="text-[11px] font-bold tracking-[0.35em] text-[#9c3025]">
          WELCOME
        </p>
      </div>

      {/* centered wide card — fits in one screen */}
      <div className="relative z-20 mx-auto flex min-h-screen max-w-5xl items-center justify-center px-8 py-24">

        <div className="w-full rounded-[36px] border border-white/10 bg-white/75 px-16 py-12 shadow-[0_30px_80px_rgba(0,0,0,0.12)] backdrop-blur-xl">

          {/* top row — emoji + heading side by side */}
          <div className="flex items-center gap-8">

            <div className="text-6xl">🎬</div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.45em] text-[#9c3025]">
                YOUR MOVIE JOURNEY STARTS HERE
              </p>
              <h1 className="mt-2 font-serif text-[48px] font-bold leading-none text-[#171717]">
                Welcome to CinePal
              </h1>
              <p className="mt-3 text-base leading-7 text-[#6b645c]">
                Movies are better when shared. We'll personalize your experience,
                recommend films you'll love, and help you meet people who enjoy the same stories.
              </p>
            </div>

          </div>

          <div className="my-8 h-[2px] w-full rounded-full bg-black/5" />

          {/* features — 2x2 grid so it fits without scrolling */}
          <div className="grid grid-cols-2 gap-4">

            <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#9c3025] text-lg text-white">
                🎯
              </div>
              <div>
                <h3 className="font-semibold text-[#171717]">Personalized Recommendations</h3>
                <p className="text-sm text-[#6d675f]">Discover movies tailored to your unique taste.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#9c3025] text-lg text-white">
                🤝
              </div>
              <div>
                <h3 className="font-semibold text-[#171717]">Find Movie Buddies</h3>
                <p className="text-sm text-[#6d675f]">Connect with people who love the same genres and films.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#9c3025] text-lg text-white">
                💬
              </div>
              <div>
                <h3 className="font-semibold text-[#171717]">Chat & Discuss</h3>
                <p className="text-sm text-[#6d675f]">Talk about movies, reviews and hidden gems together.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#9c3025] text-lg text-white">
                ⭐
              </div>
              <div>
                <h3 className="font-semibold text-[#171717]">Build Your Taste Profile</h3>
                <p className="text-sm text-[#6d675f]">Just a few quick questions and we'll personalize everything.</p>
              </div>
            </div>

          </div>

          {/* quick setup + button row */}
          <div className="mt-8 flex items-center gap-6">

            <div className="flex-1 rounded-2xl border border-[#9c3025]/15 bg-[#fff8f4] p-5">
              <p className="text-xs font-bold tracking-[0.3em] text-[#9c3025]">QUICK SETUP</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eadfd7]">
                <div className="h-full w-1/5 rounded-full bg-[#9c3025]" />
              </div>
              <div className="mt-2 flex justify-between text-sm text-[#6d675f]">
                <span>5 easy steps</span>
                <span>≈ 30 sec</span>
              </div>
            </div>

            <button
              onClick={() => navigate("/main")}
              className="shrink-0 rounded-2xl bg-[#9c3025] px-12 py-5 text-lg font-semibold tracking-wide text-white transition duration-300 hover:-translate-y-1 hover:bg-[#85271d] hover:shadow-2xl"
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

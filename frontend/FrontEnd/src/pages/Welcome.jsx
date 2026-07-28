import { useNavigate } from "react-router-dom";

import Yoda from "../assets/yoda.jpg";
import Face from "../assets/face.jpg";
import Pika from "../assets/pika.jpg";
import Dead from "../assets/dead.jpg";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#f8f5ef]">

      <div className="absolute inset-0 opacity-[0.10] [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.9),transparent_65%)]" />

      <div className="absolute -left-40 top-16 h-72 w-72 rounded-full bg-[#ffd8c8] opacity-40 blur-[120px]" />

      <div className="absolute -right-40 bottom-16 h-72 w-72 rounded-full bg-[#f8d9ca] opacity-40 blur-[120px]" />

      <div className="absolute left-8 top-8 z-20">

        <h2 className="font-serif text-3xl font-bold tracking-wide text-[#171717]">
          🎬 CinePal
        </h2>

        <p className="mt-1 text-sm text-[#6d675f]">
          Find your movie people
        </p>

      </div>

      <div className="absolute right-8 top-8 z-20 rounded-full border border-black/10 bg-white/70 px-6 py-3 shadow-xl backdrop-blur-md">

        <p className="text-[11px] font-bold tracking-[0.35em] text-[#9c3025]">
          WELCOME
        </p>

      </div>

      <img
        src={Pika}
        alt="Pikachu"
        className="absolute left-8 top-28 z-10 h-36 w-36 rotate-[-10deg] object-contain transition duration-300 hover:-translate-y-2 hover:rotate-0 hover:scale-110"
      />

      <img
        src={Dead}
        alt="Deadpool"
        className="absolute right-8 top-28 z-10 h-36 w-36 rotate-[10deg] object-contain transition duration-300 hover:-translate-y-2 hover:rotate-0 hover:scale-110"
      />

      <img
        src={Yoda}
        alt="Yoda"
        className="absolute bottom-8 left-8 z-10 h-44 w-44 object-contain transition duration-300 hover:-translate-y-2 hover:scale-110"
      />

      <img
        src={Face}
        alt="Ghostface"
        className="absolute bottom-8 right-8 z-10 h-44 w-44 rotate-6 object-contain transition duration-300 hover:-translate-y-2 hover:-rotate-2 hover:scale-110"
      />

      <div className="relative z-20 mx-auto flex min-h-screen max-w-2xl items-center justify-center px-8">

        <div className="w-full rounded-[36px] border border-black/10 bg-white/75 p-14 text-center shadow-[0_30px_80px_rgba(0,0,0,0.12)] backdrop-blur-xl">

          <div className="mb-8 text-7xl">
            🎬
          </div>

          <p className="text-[11px] font-bold tracking-[0.45em] text-[#9c3025]">
            YOUR MOVIE JOURNEY STARTS HERE
          </p>

          <h1 className="mt-5 font-serif text-[56px] font-bold leading-none text-[#171717]">
            Welcome to
            <br />
            CinePal
          </h1>

          <div className="mx-auto my-7 h-[2px] w-24 rounded-full bg-[#9c3025]" />

          <p className="mx-auto max-w-xl text-lg leading-8 text-[#6b645c]">
            Movies are better when shared. We'll personalize your experience,
            recommend films you'll love, and help you meet people who enjoy the
            same stories.
          </p>

          <div className="mt-12 space-y-5">
                        <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9c3025] text-xl text-white">
                🎯
              </div>

              <div className="text-left">
                <h3 className="font-semibold text-[#171717]">
                  Personalized Recommendations
                </h3>

                <p className="text-sm text-[#6d675f]">
                  Discover movies tailored to your unique taste.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9c3025] text-xl text-white">
                🤝
              </div>

              <div className="text-left">
                <h3 className="font-semibold text-[#171717]">
                  Find Movie Buddies
                </h3>

                <p className="text-sm text-[#6d675f]">
                  Connect with people who love the same genres and films.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9c3025] text-xl text-white">
                💬
              </div>

              <div className="text-left">
                <h3 className="font-semibold text-[#171717]">
                  Chat & Discuss
                </h3>

                <p className="text-sm text-[#6d675f]">
                  Talk about movies, reviews and hidden gems together.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9c3025] text-xl text-white">
                ⭐
              </div>

              <div className="text-left">
                <h3 className="font-semibold text-[#171717]">
                  Build Your Taste Profile
                </h3>

                <p className="text-sm text-[#6d675f]">
                  Just a few quick questions and we'll personalize everything.
                </p>
              </div>
            </div>

          </div>

          <div className="mt-12 rounded-2xl border border-[#9c3025]/15 bg-[#fff8f4] p-6">

            <p className="text-xs font-bold tracking-[0.3em] text-[#9c3025]">
              QUICK SETUP
            </p>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#eadfd7]">
              <div className="h-full w-1/5 rounded-full bg-[#9c3025]" />
            </div>

            <div className="mt-4 flex justify-between text-sm text-[#6d675f]">
              <span>5 easy steps</span>
              <span>≈ 30 sec</span>
            </div>
          </div>

          <p className="mt-8 text-sm tracking-wide text-[#777]">
            Your recommendations get better from here.
          </p>

          <button
            onClick={() => navigate("/genres")}
            className="mt-8 w-full rounded-2xl bg-[#9c3025] py-5 text-lg font-semibold tracking-wide text-white transition duration-300 hover:-translate-y-1 hover:bg-[#85271d] hover:shadow-2xl"
          >
            Let's Begin →
          </button>
                  </div>
      </div>
    </section>
  );
};

export default Welcome;
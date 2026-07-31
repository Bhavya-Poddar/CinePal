import { useNavigate } from "react-router-dom";
import bg from "../assets/cinepal.jpg";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src={bg}
        alt="cinema background"
        className="absolute inset-0 h-full w-full object-cover opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />

      <div className="relative z-10 flex min-h-screen flex-col justify-between px-12 py-12 md:px-20">
        <div className="mt-16 flex-1 flex flex-col justify-center">

          <h1
            className="font-serif text-[clamp(80px,15vw,200px)] font-black uppercase leading-none text-[#9c3025]"
            style={{ letterSpacing: "-0.02em" }}
          >
            CINEPAL
          </h1>
          <p className="mt-8 max-w-lg text-sm leading-7 text-white/60">
            Find people who love the same films you do. Connect anonymously,
            recommend movies to each other, and reveal your identity after
            5 days. Cinema has never felt this personal.
          </p>
          <div className="mt-10 flex items-center gap-4">

            <button
              onClick={() => navigate("/register")}
              className="rounded-none bg-[#9c3025] px-8 py-4 text-sm font-bold uppercase tracking-widest text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#84281e] hover:shadow-[0_8px_30px_rgba(156,48,37,0.5)]"
            >
              Sign Up
            </button>
            <span
              onClick={() => navigate("/login")}
              className="rounded-none bg-[#9c3025] px-8 py-4 text-sm font-bold uppercase tracking-widest text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#84281e] hover:shadow-[0_8px_30px_rgba(156,48,37,0.5)]"
            >
              Log In
            </span>

          </div>

        </div>

        {/* bottom right tagline */}
        <div className="self-end text-right">
          <p className="text-lg font-bold text-white">
            Experience The Magic
          </p>
          <div className="my-2 ml-auto h-px w-16 bg-white" />
          <p className="text-lg font-bold text-white">
            Of Cinema
          </p>
        </div>

      </div>

    </section>
  );
}

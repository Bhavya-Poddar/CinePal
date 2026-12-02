import { useNavigate } from "react-router-dom";
import { Clapperboard, ArrowRight, Sparkles, Users, Bookmark, MessageCircle } from "lucide-react";
import bg from "../assets/cinepal.jpg";

export default function Landing() {
  const navigate = useNavigate();
  return <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#09090d]">
    <img src={bg} alt="A theater before the film begins" className="absolute inset-0 h-full w-full object-cover opacity-30" />
    <div className="absolute inset-0 bg-gradient-to-r from-[#09090d] via-[#09090d]/80 to-[#09090d]/30" />
    <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-[#09090d]/25" />
    <header className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-10 lg:px-16">
      <div className="flex items-center gap-2.5 text-white"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-300/15 text-violet-200"><Clapperboard size={20} /></span><span className="font-[Manrope] text-xl font-extrabold tracking-[-.06em]">cine<span className="text-violet-300">pal</span></span></div>
      <button onClick={() => navigate("/login")} className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[.07]">Log in</button>
    </header>
    <section className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 items-center px-6 py-16 sm:px-10 lg:px-16">
      <div className="max-w-[720px]">
        <p className="mb-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[.23em] text-violet-200"><Sparkles size={14} />A more personal way to find films</p>
        <h1 className="text-[clamp(3.5rem,10vw,8rem)] font-extrabold leading-[.91] tracking-[-.065em] text-white">For the love<br />of <span className="text-violet-200">the story.</span></h1>
        <p className="mt-7 max-w-xl text-base leading-7 text-[#c2c0cd] sm:text-lg sm:leading-8">Discover films that feel made for you. Keep a record of what moves you, and find your people along the way.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <button onClick={() => navigate("/register")} className="cp-primary inline-flex items-center gap-2 px-6 py-3.5 text-sm">Create your account<ArrowRight size={16} /></button>
          <button onClick={() => navigate("/login")} className="rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/[.07]">I already have an account</button>
        </div>
        <div className="mt-14 grid max-w-[650px] grid-cols-1 gap-3 sm:grid-cols-3">
          {[[Bookmark,"Build your watchlist","Keep the films you want to see close."],[Sparkles,"Find your next favorite","Explore recommendations shaped by your taste."],[Users,"Meet your movie people","Share your perspective with the community."]].map(([Icon,title,description])=><div key={title} className="border-l border-violet-200/30 pl-4 py-1"><Icon size={17} className="mb-3 text-violet-200"/><p className="text-sm font-semibold text-white">{title}</p><p className="mt-1 text-xs leading-5 text-[#9998a8]">{description}</p></div>)}
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-20 right-[8%] hidden h-[390px] w-[260px] rotate-[8deg] overflow-hidden rounded-[22px] border border-white/15 bg-black/40 shadow-2xl backdrop-blur-sm lg:block">
        <img src={bg} alt="" className="h-full w-full object-cover opacity-75"/><div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-transparent"/><div className="absolute bottom-6 left-5"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-violet-200">Your cinema, curated</p><p className="mt-2 font-[Manrope] text-xl font-bold text-white">Stories worth<br/>staying for.</p></div>
      </div>
    </section>
    <footer className="relative z-10 flex items-center gap-2 px-6 pb-7 text-xs text-[#777687] sm:px-10 lg:px-16"><MessageCircle size={14} />Movies are better when shared.</footer>
  </main>;
}

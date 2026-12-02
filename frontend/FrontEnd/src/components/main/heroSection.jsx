import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Search } from "lucide-react";
import bg from "../../assets/cinepal.jpg";

export default function Hero() {
  const navigate = useNavigate();
  return (
    <section className="relative min-h-[610px] overflow-hidden border-b border-white/[.06] pt-[72px] md:min-h-[680px]">
      <img src={bg} alt="A cinematic theater" className="absolute inset-0 h-full w-full object-cover object-center opacity-35" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#09090d] via-[#09090d]/90 to-[#09090d]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-transparent to-[#09090d]/15" />
      <div className="cp-shell relative flex min-h-[538px] items-center py-16 md:min-h-[608px]">
        <div className="max-w-[680px]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[.08] px-3.5 py-2 text-xs font-medium text-violet-100"><Sparkles size={14} className="text-violet-300" />Your next favorite is waiting</div>
          <h1 className="max-w-[700px] text-[clamp(2.9rem,8vw,6.4rem)] font-extrabold leading-[.98] text-white">Find your kind<br className="hidden sm:block" /> of <span className="text-violet-200">movie magic.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#c0becb] md:text-lg md:leading-8">A home for the films you love, the stories you haven’t found yet, and the people who get why they matter.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button onClick={() => navigate("/search")} className="cp-primary inline-flex items-center gap-2.5 px-5 py-3.5 text-sm"><Search size={17} />Explore films<ArrowRight size={16} /></button>
            <button onClick={() => navigate("/community")} className="rounded-xl border border-white/15 bg-white/[.055] px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/25 hover:bg-white/[.09]">Join the conversation</button>
          </div>
          <div className="mt-12 flex items-center gap-6 text-xs text-[#9694a4]"><span><b className="mr-2 text-violet-200">01</b>Discover</span><span className="h-px w-7 bg-white/15" /><span><b className="mr-2 text-violet-200">02</b>Save</span><span className="h-px w-7 bg-white/15" /><span><b className="mr-2 text-violet-200">03</b>Share</span></div>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-10 right-[9%] hidden h-48 w-48 rounded-full border border-violet-200/10 md:block" />
      <div className="pointer-events-none absolute bottom-[74px] right-[12%] hidden h-32 w-32 rounded-full border border-white/[.07] md:block" />
    </section>
  );
}

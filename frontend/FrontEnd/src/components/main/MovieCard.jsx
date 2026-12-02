import { Star, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

const IMG = "https://image.tmdb.org/t/p/w500";

export default function MovieCard({ movie }) {
  const navigate = useNavigate();
  const year = movie.release_date?.slice(0, 4) || "";
  const score = Number(movie.vote_average || 0).toFixed(1);
  return (
    <button type="button" onClick={() => navigate(`/movie/${movie.id}`)} aria-label={`View ${movie.title}`} className="group w-[158px] shrink-0 text-left sm:w-[190px]">
      <div className="relative aspect-[2/3] overflow-hidden rounded-[14px] bg-[#171720] ring-1 ring-white/[.06] transition duration-300 group-hover:-translate-y-1 group-hover:ring-violet-300/40 group-hover:shadow-[0_18px_42px_rgba(0,0,0,.4)]">
        {movie.poster_path ? <img src={`${IMG}${movie.poster_path}`} alt={movie.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.045]" /> : <div className="flex h-full items-center justify-center text-sm text-[#777687]">Poster unavailable</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10 opacity-70 transition group-hover:opacity-100" />
        <span className="absolute bottom-3 left-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"><Play size={15} fill="currentColor" /></span>
        {movie.vote_average > 0 && <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full border border-white/10 bg-black/65 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur"><Star size={11} className="fill-amber-300 text-amber-300" />{score}</span>}
      </div>
      <div className="px-0.5 pt-3">
        <h3 className="truncate text-[13px] font-semibold text-[#eeeef4] transition group-hover:text-violet-200 sm:text-sm">{movie.title}</h3>
        <p className="mt-1 text-xs text-[#858392]">{year || "Film"}</p>
      </div>
    </button>
  );
}

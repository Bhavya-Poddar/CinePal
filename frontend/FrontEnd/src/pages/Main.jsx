import Navbar from "../components/main/Navbar";
import Hero from "../components/main/heroSection";
import bg from "../assets/cinepal.jpg";
import MovieRow from "../components/main/MovieRow";
import Recommendations from "../components/main/Recommendations";
export default function Main() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      {/* Background Image */}
      <img
        src={bg}
        alt="Cinema Background"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"></div>

      {/* Content */}
      <div className="relative z-10">
        <Navbar />
        <Hero />
        <MovieRow />
        <Recommendations />
      </div>
    </div>
  );
}
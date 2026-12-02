import Navbar from "../components/main/Navbar";
import Hero from "../components/main/heroSection";
import MovieRow from "../components/main/MovieRow";
import Recommendations from "../components/main/Recommendations";
export default function Main() {
  return (
    <div className="cp-page">
      <div className="relative z-10">
        <Navbar />
        <Hero />
        <MovieRow />
        <Recommendations />
      </div>
    </div>
  );
}

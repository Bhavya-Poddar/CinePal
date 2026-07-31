import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";              // Landing Page
import Login from "./pages/LoginPage";
import Register from "./pages/RegisterPage";
import Welcome from "./pages/Welcome";
import Genres from "./pages/Genres";
import Movies from "./pages/Movies";
import ActorPreference from "./pages/ActorsPreference";
import RegionPreference from "./pages/RegionPreference";
import Main from "./pages/Main"
import MoviePage from "./pages/MoviePage";
import Watchlist from "./pages/Watchlist";
import SearchPage from "./pages/SearchPage";
import Profile from "./pages/Profile";
import Community from "./pages/Community";
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/genres" element={<Genres />} />
      <Route path="/movies" element={<Movies />} />
      <Route path="/actors" element={<ActorPreference />} />
      <Route path="/languages" element={<RegionPreference />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/dashboard" element={<Home />} />
      <Route path="/main" element={<Main />} />
      <Route path="/movie/:id" element={<MoviePage />} />
      <Route path="/watchlist" element={<Watchlist />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/community" element={<Community />} />
    </Routes>
  );
}

export default App;
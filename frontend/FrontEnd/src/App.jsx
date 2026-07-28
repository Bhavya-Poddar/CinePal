import { Routes, Route } from "react-router-dom";

import Welcome from "./pages/Welcome";
import Login from "./pages/LoginPage";
import Register from "./pages/RegisterPage";
import Home from "./pages/Home";
import Genres from "./pages/Genres";
import Movies from "./pages/Movies";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/genres" element={<Genres />} />
      <Route path="/movies" element={<Movies />} />
      <Route path="/home" element={<Home />} />
    </Routes>
  );
}

export default App;
import { useEffect, useState } from "react";
import { getCurrentUser } from "../../services/userService";
import { genreMap } from "../../data/genreMap";
import RecommendationRow from "./RecommendationRow";

export default function Recommendations() {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    async function loadUser() {
      try {
        const user = await getCurrentUser();

        console.log("USER:", user);
        console.log("FAV GENRES:", user.favouriteGenres);

        setGenres(user.favouriteGenres || []);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    }

    loadUser();
  }, []);

  return (
    <>
      {genres.map((genre) => (
        <RecommendationRow
          key={genre}
          title={`${genre} Picks`}
          genreId={genreMap[genre]}
        />
      ))}
    </>
  );
}
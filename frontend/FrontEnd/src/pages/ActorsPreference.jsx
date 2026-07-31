import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  discoverActorsByMovie,
  searchActors,
} from "../services/tmdbServices";

import ActorCard from "../components/movie prefrence/actorCard";
import ActorSearch from "../components/movie prefrence/actorSearch";
import SelectedActors from "../components/movie prefrence/selectedActors";
import LoadingSpinner from "../components/movie prefrence/LoadingSpinner";
import bg from "../assets/cinepal.jpg";

export default function Actors() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    genres = [],
    movies = [],
  } = location.state || {};

  const [recommendedActors, setRecommendedActors] = useState([]);
  const [selectedActors, setSelectedActors] = useState([]);

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);

  const toggleActor = (actor) => {
    const exists = selectedActors.find(
      (a) => a.id === actor.id
    );

    if (exists) {
      setSelectedActors((prev) =>
        prev.filter((a) => a.id !== actor.id)
      );
    } else {
      setSelectedActors((prev) => [...prev, actor]);
    }
  };

  useEffect(() => {
    async function loadActors() {
      setLoading(true);

      const actorMap = new Map();

      try {
        for (const movie of movies) {
          const cast = await discoverActorsByMovie(movie.id);

          cast.slice(0, 10).forEach((actor) => {
            if (!actorMap.has(actor.id)) {
              actorMap.set(actor.id, actor);
            }
          });
        }

        setRecommendedActors(
          Array.from(actorMap.values())
        );
      } catch (err) {
        console.error(err);
      }

      setLoading(false);
    }

    if (movies.length) {
      loadActors();
    } else {
      setLoading(false);
    }
  }, [movies]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      setSearchLoading(true);

      try {
        const actors = await searchActors(query);
        setSearchResults(actors || []);
      } catch (err) {
        console.error(err);
      }

      setSearchLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <section className="relative min-h-screen overflow-hidden bg-black pb-36">

      {/* curtain background image */}
      <img
        src={bg}
        alt="cinema background"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />

      {/* dark overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* dot grid */}
      <div className="fixed inset-0 opacity-[0.07] pointer-events-none [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />

      <div className="relative mx-auto max-w-7xl px-8 py-10">

        <button
          onClick={() => navigate(-1)}
          className="mb-6 font-semibold text-white/80 transition hover:-translate-x-1 hover:text-white"
        >
          ← Back
        </button>

        <div className="rounded-[32px] border border-white/10 bg-white/10 p-10 shadow-2xl backdrop-blur-md">

          <h1 className="text-4xl font-bold text-white">
            Choose Your Favorite Actors
          </h1>

          <p className="mt-3 text-lg text-white/60">
            Pick at least 5 actors you enjoy watching.
          </p>

          <ActorSearch
            query={query}
            setQuery={setQuery}
            loading={searchLoading}
          />

          <SelectedActors
            selectedActors={selectedActors}
            toggleActor={toggleActor}
          />

        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>

            {query && (
              <div className="mt-12">

                <h2 className="mb-6 text-3xl font-bold text-white">
                  Search Results
                </h2>

                {searchResults.length === 0 ? (
                  <p className="text-white/50">
                    No actors found.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-5">
                    {searchResults.map((actor) => (
                      <ActorCard
                        key={actor.id}
                        actor={actor}
                        selected={selectedActors.some(
                          (a) => a.id === actor.id
                        )}
                        onClick={() => toggleActor(actor)}
                      />
                    ))}
                  </div>
                )}

              </div>
            )}

            <div className="mt-14">

              <h2 className="mb-6 text-3xl font-bold text-white">
                Recommended Actors
              </h2>

              <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-5">
                {recommendedActors.slice(0, 20).map((actor) => (
                  <ActorCard
                    key={actor.id}
                    actor={actor}
                    selected={selectedActors.some(
                      (a) => a.id === actor.id
                    )}
                    onClick={() => toggleActor(actor)}
                  />
                ))}
              </div>

            </div>

          </>
        )}

      </div>

      {/* sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-black/70 p-5 shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <p className="font-semibold text-white">
            {selectedActors.length} / 5 Actors Selected
          </p>

          <button
            disabled={selectedActors.length < 5}
            onClick={() =>
              navigate("/languages", {
                state: {
                  genres,
                  movies,
                  actors: selectedActors,
                },
              })
            }
            className="rounded-xl bg-[#9c3025] px-8 py-4 text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Continue →
          </button>

        </div>
      </div>

    </section>
  );
}

import { useEffect, useState } from "react";
import { getCurrentUser } from "../services/userService";


export default function Profile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadUser();
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black px-8 py-32 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col items-center">
          <div className="mb-6 flex h-32 w-32 items-center justify-center rounded-full bg-[#9c3025] text-5xl font-bold">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <h1 className="text-4xl font-bold">{user.name}</h1>
          <p className="mt-2 text-gray-400">{user.email}</p>
        </div>
      </div>
      <div className="mt-10 grid grid-cols-3 gap-6">
  <div className="rounded-xl bg-zinc-900 p-6 text-center border border-white/10">
    <h2 className="text-3xl font-bold text-[#9c3025]">
      {user.watchlist?.length || 0}
    </h2>
    <p className="mt-2 text-gray-400">Watchlist</p>
  </div>

  <div className="rounded-xl bg-zinc-900 p-6 text-center border border-white/10">
    <h2 className="text-3xl font-bold text-[#9c3025]">
      {user.favouriteGenres?.length || 0}
    </h2>
    <p className="mt-2 text-gray-400">Genres</p>
  </div>

  <div className="rounded-xl bg-zinc-900 p-6 text-center border border-white/10">
    <h2 className="text-3xl font-bold text-[#9c3025]">
      {user.favouriteActors?.length || 0}
    </h2>
    <p className="mt-2 text-gray-400">Actors</p>
  </div>
</div>
<div className="mt-12">
  <h2 className="mb-5 text-2xl font-bold">
    Favorite Genres
  </h2>

  <div className="flex flex-wrap gap-3">
    {user.favouriteGenres?.map((genre) => (
      <span
        key={genre}
        className="rounded-full bg-[#9c3025]/20 border border-[#9c3025] px-4 py-2"
      >
        {genre}
      </span>
    ))}
  </div>
</div>
<div className="mt-12 flex gap-4">
  <button
    className="rounded-lg bg-[#9c3025] px-6 py-3 font-semibold hover:bg-[#b53a2d]"
  >
    Edit Preferences
  </button>

  <button
    className="rounded-lg border border-red-500 px-6 py-3 text-red-400 hover:bg-red-500 hover:text-white"
  >
    Logout
  </button>
</div>
    </div>

  );
}
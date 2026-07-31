import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getUserProfile,
  getUserPosts,
  followUser,
  unfollowUser,
  likePost,
} from "../services/communityService";
import bg from "../assets/cinepal.jpg";

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function Avatar({ name, avatar, size = "h-20 w-20" }) {
  if (avatar)
    return (
      <img src={avatar} alt={name} className={`${size} rounded-full object-cover ring-4 ring-[#9c3025]/40`} />
    );
  return (
    <div
      className={`${size} flex items-center justify-center rounded-full bg-[#9c3025] text-3xl font-bold text-white ring-4 ring-[#9c3025]/40`}
    >
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

export default function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isOwnProfile = currentUser._id === userId;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [profileRes, postsRes] = await Promise.all([
          getUserProfile(userId),
          getUserPosts(userId),
        ]);
        setProfile(profileRes.data);
        setPosts(postsRes.data);
        setFollowing(
          profileRes.data.followers?.some((f) => f._id === currentUser._id)
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const handleFollow = async () => {
    setFollowLoading(true);
    try {
      if (following) {
        await unfollowUser(userId);
        setProfile((prev) => ({
          ...prev,
          followers: prev.followers.filter((f) => f._id !== currentUser._id),
        }));
      } else {
        await followUser(userId);
        setProfile((prev) => ({
          ...prev,
          followers: [...prev.followers, { _id: currentUser._id, name: currentUser.name }],
        }));
      }
      setFollowing(!following);
    } catch (err) {
      console.error(err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleLike = async (id) => {
    try {
      const res = await likePost(id);
      setPosts((prev) => prev.map((p) => (p._id === id ? res.data : p)));
    } catch (err) {
      console.error(err);
    }
  };

  const totalLikes = posts.reduce((acc, p) => acc + (p.likes?.length || 0), 0);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-[#9c3025]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <p className="text-white/50">User not found.</p>
      </div>
    );
  }

  return (
    <section className="relative min-h-screen overflow-hidden bg-black">
      <img
        src={bg}
        alt="bg"
        className="fixed inset-0 h-full w-full object-cover opacity-60"
      />
      <div className="fixed inset-0 bg-black/60" />

      <div className="relative mx-auto max-w-2xl px-4 py-10">

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 font-semibold text-white/60 transition hover:-translate-x-1 hover:text-white"
        >
          ← Back
        </button>

        {/* Profile Card */}
        <div className="rounded-[28px] border border-white/10 bg-white/10 p-8 text-center backdrop-blur-md">

          <Avatar name={profile.name} avatar={profile.avatar} />

          <h1 className="mt-4 text-2xl font-bold text-white">{profile.name}</h1>
          <p className="mt-1 text-sm text-white/40">{profile.email}</p>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-4 gap-3">
            {[
              { label: "Posts", value: posts.length },
              { label: "Likes", value: totalLikes },
              { label: "Followers", value: profile.followers?.length || 0 },
              { label: "Following", value: profile.following?.length || 0 },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-white/10 bg-white/5 py-4"
              >
                <p className="text-xl font-bold text-white">{s.value}</p>
                <p className="mt-1 text-xs text-white/40">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Follow Button */}
          {!isOwnProfile && (
            <button
              onClick={handleFollow}
              disabled={followLoading}
              className={`mt-6 w-full rounded-2xl py-3 text-sm font-bold transition ${
                following
                  ? "border border-white/20 text-white/60 hover:border-red-500/40 hover:text-red-400"
                  : "bg-[#9c3025] text-white hover:bg-[#84281e]"
              }`}
            >
              {followLoading ? "..." : following ? "Unfollow" : "Follow"}
            </button>
          )}

          {/* Genres */}
          {profile.favouriteGenres?.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {profile.favouriteGenres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-[#9c3025]/30 bg-[#9c3025]/10 px-3 py-1 text-xs font-semibold text-[#9c3025]"
                >
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Posts */}
        <h2 className="mb-4 mt-10 text-lg font-bold text-white">
          Posts · {posts.length}
        </h2>

        {posts.length === 0 ? (
          <div className="rounded-[24px] border border-white/10 bg-white/5 py-16 text-center">
            <p className="text-3xl">🎬</p>
            <p className="mt-3 text-white/40">No posts yet.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => {
              const liked = post.likes?.includes(currentUser._id);
              return (
                <div
                  key={post._id}
                  className="rounded-[20px] border border-white/10 bg-white/10 p-5 backdrop-blur-md"
                >
                  <p className="text-sm leading-7 text-white/80">{post.text}</p>

                  {post.rating && (
                    <div className="mt-2 flex items-center gap-1">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <span
                          key={i}
                          className={`text-sm ${i < post.rating ? "text-yellow-400" : "text-white/20"}`}
                        >
                          ★
                        </span>
                      ))}
                      <span className="ml-1 text-xs text-white/40">{post.rating}/10</span>
                    </div>
                  )}

                  {post.movie?.title && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                      {post.movie.poster && (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${post.movie.poster}`}
                          alt={post.movie.title}
                          className="h-10 w-7 rounded object-cover"
                        />
                      )}
                      <p className="text-xs font-semibold text-white">
                        {post.movie.title}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-white/40">
                    <button
                      onClick={() => handleLike(post._id)}
                      className={liked ? "text-[#9c3025]" : "hover:text-white"}
                    >
                      {liked ? "❤️" : "🤍"} {post.likes?.length || 0}
                    </button>
                    <span>💬 {post.comments?.length || 0}</span>
                    <span>{timeAgo(post.createdAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

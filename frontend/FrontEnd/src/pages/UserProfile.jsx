import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getUserProfile,
  getUserPosts,
  followUser,
  unfollowUser,
  likePost,
} from "../services/communityService";
import { acceptFriendRequest, cancelFriendRequest, getFriendProfile, getFriendRequests, rejectFriendRequest, removeFriend, sendFriendRequest } from "../services/friendService";
import { startConversation } from "../services/messageService";
import bg from "../assets/cinepal.jpg";
import { avatarUrl } from "../utils/avatarUrl";
import { getAuthItem } from "../utils/authStorage";
import Navbar from "../components/main/Navbar";

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function movieTitle(value) {
  if (typeof value !== "string" || !value.startsWith("{")) return value;
  try { return JSON.parse(value)?.title || value; }
  catch (error) { console.warn("Ignoring malformed favorite movie data", error); return value; }
}

function Avatar({ name, avatar, size = "h-20 w-20" }) {
  if (avatar)
    return (
      <img src={avatarUrl(avatar)} alt={name} className={`${size} rounded-full object-cover ring-4 ring-violet-300/35`} />
    );
  return (
    <div
      className={`${size} flex items-center justify-center rounded-full bg-violet-300/20 text-3xl font-bold text-violet-100 ring-4 ring-violet-300/25`}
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
  const [friendInfo, setFriendInfo] = useState(null);
  const [friendLoading, setFriendLoading] = useState(false);

  const currentUser = JSON.parse(getAuthItem("user") || "{}");
  const isOwnProfile = currentUser._id === userId;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [profileRes, postsRes, friendRes] = await Promise.all([
          getUserProfile(userId),
          getUserPosts(userId),
          getFriendProfile(userId),
        ]);
        setProfile(profileRes.data);
        setPosts(postsRes.data);
        setFriendInfo(friendRes.data);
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
  }, [userId, currentUser._id]);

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

  const handleFriendAction = async () => {
    if (!friendInfo) return;
    if (friendInfo.friendship === "friends") {
      const ok = window.confirm("Remove this person from your friends?");
      if (!ok) return;
    }
    setFriendLoading(true);
    try {
      if (friendInfo.friendship === "friends") await removeFriend(userId);
      else if (friendInfo.friendship === "outgoing") {
        const { data } = await getFriendRequests("outgoing");
        const request = data.find((item) => String(item.recipient?._id) === String(userId));
        if (request) await cancelFriendRequest(request._id);
      } else if (friendInfo.friendship === "incoming") {
        const { data } = await getFriendRequests("incoming");
        const request = data.find((item) => String(item.requester?._id) === String(userId));
        if (request) await acceptFriendRequest(request._id);
      } else await sendFriendRequest(userId);
      const { data } = await getFriendProfile(userId);
      setFriendInfo(data);
    } catch (err) { console.error(err); }
    finally { setFriendLoading(false); }
  };

  const declineFriendRequest = async () => {
    setFriendLoading(true);
    try {
      const { data } = await getFriendRequests("incoming");
      const request = data.find((item) => String(item.requester?._id) === String(userId));
      if (request) await rejectFriendRequest(request._id);
      const profileData = await getFriendProfile(userId);
      setFriendInfo(profileData.data);
    } catch (err) { console.error(err); }
    finally { setFriendLoading(false); }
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
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-violet-300" />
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
      <img src={bg} alt="" className="fixed inset-0 h-full w-full object-cover opacity-20" />
      <div className="fixed inset-0 bg-[#09090d]/85" />
      <Navbar />

      <div className="relative mx-auto max-w-4xl px-4 pb-12 pt-24">

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 font-semibold text-white/60 transition hover:-translate-x-1 hover:text-white"
        >
          ← Back
        </button>

        {/* Profile Card */}
        <div className="overflow-hidden rounded-[28px] border border-white/[.08] bg-[#111117]">
          <div className="relative h-36 sm:h-52">{profile.coverImage ? <img src={profile.coverImage} alt="" className="h-full w-full object-cover"/> : <div className="h-full bg-[radial-gradient(ellipse_at_70%_15%,rgba(129,140,248,.28),transparent_42%),linear-gradient(120deg,#16151f,#25203b_55%,#111117)]"/>}<div className="absolute inset-0 bg-gradient-to-t from-[#111117] to-transparent"/></div>
          <div className="px-5 pb-6 text-center sm:px-8">
          <div className="-mt-12 flex justify-center"><Avatar name={profile.name} avatar={profile.avatar} /></div>
          <h1 className="mt-4 text-2xl font-bold text-white">{profile.name}</h1>
          <p className="mt-1 text-sm text-violet-200">@{profile.username || "cinephile"}</p>
          {profile.bio&&<p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#b7b5c2]">{profile.bio}</p>}
          <p className="mt-2 text-[11px] text-[#777687]">{profile.createdAt?`CinePal member since ${new Intl.DateTimeFormat(undefined,{month:"long",year:"numeric"}).format(new Date(profile.createdAt))}`:"CinePal member"}</p>
          {isOwnProfile&&<button onClick={()=>navigate("/profile")} className="mt-4 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[.08]">Edit profile</button>}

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
                  ? "border border-white/20 text-white/60 hover:border-rose-300/40 hover:text-rose-200"
                  : "bg-violet-300 text-[#17121f] hover:bg-violet-200"
              }`}
            >
              {followLoading ? "..." : following ? "Unfollow" : "Follow"}
            </button>
          )}

          {!isOwnProfile && friendInfo && <div className="mt-3 flex gap-2">
            {friendInfo.friendship === "friends" ? <>
              <button onClick={async () => { try { const { data } = await startConversation(userId); navigate(`/chat/${data._id}`); } catch (err) { console.error(err); } }} className="flex-1 rounded-xl bg-violet-300/15 py-3 text-sm font-bold text-violet-100 transition hover:bg-violet-300/25">Message</button>
              <button onClick={() => navigate(`/recommendations?to=${userId}`)} className="flex-1 rounded-xl border border-violet-200/10 bg-white/[.035] py-3 text-sm font-semibold text-[#d4d2dc] transition hover:bg-violet-300/[.08] hover:text-violet-100">Suggest movie</button>
              <button disabled={friendLoading} onClick={handleFriendAction} className="rounded-xl border border-white/10 px-4 py-3 text-sm text-[#aaa8b8] hover:bg-white/[.06]">Remove friend</button>
            </> : friendInfo.friendship === "incoming" ? <>
              <button disabled={friendLoading} onClick={handleFriendAction} className="flex-1 rounded-xl bg-violet-300/15 py-3 text-sm font-bold text-violet-100 hover:bg-violet-300/25">Accept request</button>
              <button disabled={friendLoading} onClick={declineFriendRequest} className="rounded-xl border border-white/10 px-4 py-3 text-sm text-[#aaa8b8] hover:bg-white/[.06]">Decline</button>
            </> : <button disabled={friendLoading} onClick={handleFriendAction} className="w-full rounded-xl border border-violet-300/20 bg-violet-300/10 py-3 text-sm font-bold text-violet-100 transition hover:bg-violet-300/20">{friendLoading ? "Updating…" : friendInfo.friendship === "outgoing" ? "Cancel friend request" : "Add friend"}</button>}
          </div>}

          {!isOwnProfile && friendInfo?.mutualFriends?.length > 0 && <div className="mt-4 text-left"><p className="mb-2 text-xs font-semibold text-[#9998a8]">{friendInfo.mutualFriends.length} mutual {friendInfo.mutualFriends.length === 1 ? "friend" : "friends"}</p><div className="flex flex-wrap gap-2">{friendInfo.mutualFriends.slice(0, 5).map((mutual) => <span key={mutual._id} className="rounded-full border border-white/[.08] bg-white/[.04] px-2.5 py-1 text-[11px] text-[#c6c4d0]">{mutual.name}</span>)}</div></div>}

          {/* Genres */}
          {profile.favouriteGenres?.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {profile.favouriteGenres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-violet-300/20 bg-violet-300/[.08] px-3 py-1 text-xs font-semibold text-violet-100"
                >
                  {g}
                </span>
              ))}
            </div>
          )}
          {Array.isArray(profile.favouriteMovies) && profile.favouriteMovies.length > 0 && <div className="mt-6 text-left"><h2 className="mb-3 text-sm font-semibold text-white">Favorite movies</h2><div className="flex flex-wrap gap-2">{profile.favouriteMovies.slice(0,8).map((movie,index)=><span key={`${index}-${String(movie)}`} className="rounded-xl border border-white/[.08] bg-white/[.035] px-3 py-2 text-xs text-[#d4d2dc]">{movieTitle(movie)}</span>)}</div></div>}
          </div>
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
                      className={liked ? "text-violet-200" : "hover:text-white"}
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

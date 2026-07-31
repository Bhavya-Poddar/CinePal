import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getPosts,
  getTrendingPosts,
  createPost,
  editPost,
  deletePost,
  likePost,
  addComment,
  deleteComment,
} from "../services/communityService";
import bg from "../assets/cinepal.jpg";
import { Link } from "react-router-dom";

const API_IMG = "https://image.tmdb.org/t/p/w92";

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function Avatar({ name, avatar, size = "h-10 w-10" }) {
  if (avatar)
    return (
      <img src={avatar} alt={name} className={`${size} rounded-full object-cover`} />
    );
  return (
    <div
      className={`${size} flex items-center justify-center rounded-full bg-[#9c3025] text-sm font-bold text-white`}
    >
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

function StarRating({ rating, onChange }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: 10 }).map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange && onChange(i + 1)}
          className={`text-lg transition ${
            i < rating ? "text-yellow-400" : "text-white/20"
          } ${onChange ? "hover:text-yellow-300" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function Community() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [tab, setTab] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [rating, setRating] = useState(0);
  const [creating, setCreating] = useState(false);
  const [commentTexts, setCommentTexts] = useState({});
  const [expandedComments, setExpandedComments] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editRating, setEditRating] = useState(0);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res =
        tab === "trending" ? await getTrendingPosts() : await getPosts();
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [tab]);

  const handleCreate = async () => {
    if (!text.trim()) return;
    setCreating(true);
    try {
      const res = await createPost({ text, rating: rating || null });
      setPosts((prev) => [res.data, ...prev]);
      setText("");
      setRating(0);
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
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

  const handleComment = async (id) => {
    const t = commentTexts[id];
    if (!t?.trim()) return;
    try {
      const res = await addComment(id, t);
      setPosts((prev) => prev.map((p) => (p._id === id ? res.data : p)));
      setCommentTexts((prev) => ({ ...prev, [id]: "" }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    try {
      const res = await deleteComment(postId, commentId);
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.data : p)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deletePost(id);
      setPosts((prev) => prev.filter((p) => p._id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = async (id) => {
    try {
      const res = await editPost(id, { text: editText, rating: editRating || null });
      setPosts((prev) => prev.map((p) => (p._id === id ? res.data : p)));
      setEditingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-black">
      <img
        src={bg}
        alt="bg"
        className="fixed inset-0 h-full w-full object-cover opacity-60"
      />
      <div className="fixed inset-0 bg-black/60" />

      <div className="relative mx-auto max-w-2xl px-4 py-10">

        {/* Header */}
        {/* Header */}
<div className="mb-8 text-center">
  <h1 className="font-serif text-4xl font-bold text-white">
    Community
  </h1>

  <p className="mt-2 text-white/50">
    Share your thoughts with movie lovers
  </p>

  <Link to="/chat">
    <button className="mt-5 rounded-xl bg-[#9c3025] px-5 py-3 text-white hover:bg-[#84281e]">
      💬 Open Chat
    </button>
  </Link>
</div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 rounded-2xl border border-white/10 bg-white/5 p-1 backdrop-blur-md">
          {["latest", "trending"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-xl py-2 text-sm font-semibold capitalize transition ${
                tab === t
                  ? "bg-[#9c3025] text-white shadow"
                  : "text-white/50 hover:text-white"
              }`}
            >
              {t === "trending" ? "🔥 Trending" : "✨ Latest"}
            </button>
          ))}
        </div>

        {/* Create Post */}
        <div className="mb-8 rounded-[24px] border border-white/10 bg-white/10 p-6 backdrop-blur-md">
          <div className="flex gap-3">
            <Avatar name={currentUser.name} avatar={currentUser.avatar} />
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's on your mind?"
              rows={3}
              className="flex-1 resize-none rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-[#9c3025] focus:ring-1 focus:ring-[#9c3025]"
            />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/40">Rate a movie:</span>
              <StarRating rating={rating} onChange={setRating} />
              {rating > 0 && (
                <button
                  onClick={() => setRating(0)}
                  className="text-xs text-white/30 hover:text-white/60"
                >
                  clear
                </button>
              )}
            </div>
            <button
              onClick={handleCreate}
              disabled={creating || !text.trim()}
              className="rounded-xl bg-[#9c3025] px-6 py-2 text-sm font-semibold text-white transition hover:bg-[#84281e] disabled:opacity-40"
            >
              {creating ? "Posting..." : "Post"}
            </button>
          </div>
        </div>

        {/* Posts */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-[#9c3025]" />
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-[24px] border border-white/10 bg-white/5 py-20 text-center backdrop-blur-md">
            <p className="text-4xl">🎬</p>
            <p className="mt-4 text-white/40">No posts yet. Be the first!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {posts.map((post) => {
              const isOwner = post.user?._id === currentUser._id;
              const liked = post.likes?.includes(currentUser._id);
              const isEditing = editingId === post._id;

              return (
                <div
                  key={post._id}
                  className="rounded-[24px] border border-white/10 bg-white/10 p-6 backdrop-blur-md transition hover:border-white/20"
                >
                  {/* Post Header */}
                  <div className="flex items-start justify-between">
                    <div
                      className="flex cursor-pointer items-center gap-3"
                      onClick={() => navigate(`/profile/${post.user?._id}`)}
                    >
                      <Avatar
                        name={post.user?.name}
                        avatar={post.user?.avatar}
                      />
                      <div>
                        <p className="font-semibold text-white hover:underline">
                          {post.user?.name}
                        </p>
                        <p className="text-xs text-white/40">
                          {timeAgo(post.createdAt)}
                        </p>
                      </div>
                    </div>
                    {isOwner && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingId(post._id);
                            setEditText(post.text);
                            setEditRating(post.rating || 0);
                          }}
                          className="rounded-lg border border-white/10 px-3 py-1 text-xs text-white/50 transition hover:border-white/30 hover:text-white"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(post._id)}
                          className="rounded-lg border border-red-500/20 px-3 py-1 text-xs text-red-400 transition hover:border-red-500/50 hover:text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Post Body */}
                  {isEditing ? (
                    <div className="mt-4">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={3}
                        className="w-full resize-none rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white outline-none focus:border-[#9c3025]"
                      />
                      <div className="mt-2 flex items-center gap-3">
                        <StarRating rating={editRating} onChange={setEditRating} />
                        <div className="ml-auto flex gap-2">
                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-white/10 px-4 py-1.5 text-xs text-white/50 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleEdit(post._id)}
                            className="rounded-lg bg-[#9c3025] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#84281e]"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm leading-7 text-white/80">
                      {post.text}
                    </p>
                  )}

                  {/* Rating */}
                  {post.rating && !isEditing && (
                    <div className="mt-3 flex items-center gap-2">
                      <StarRating rating={post.rating} />
                      <span className="text-xs text-white/40">{post.rating}/10</span>
                    </div>
                  )}

                  {/* Movie */}
                  {post.movie?.title && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                      {post.movie.poster && (
                        <img
                          src={`${API_IMG}${post.movie.poster}`}
                          alt={post.movie.title}
                          className="h-12 w-8 rounded object-cover"
                        />
                      )}
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {post.movie.title}
                        </p>
                        {post.movie.releaseDate && (
                          <p className="text-xs text-white/40">
                            {post.movie.releaseDate?.slice(0, 4)}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-5 flex items-center gap-4 border-t border-white/5 pt-4">
                    <button
                      onClick={() => handleLike(post._id)}
                      className={`flex items-center gap-1.5 text-sm transition ${
                        liked ? "text-[#9c3025]" : "text-white/40 hover:text-white"
                      }`}
                    >
                      {liked ? "❤️" : "🤍"} {post.likes?.length || 0}
                    </button>
                    <button
                      onClick={() =>
                        setExpandedComments((prev) => ({
                          ...prev,
                          [post._id]: !prev[post._id],
                        }))
                      }
                      className="flex items-center gap-1.5 text-sm text-white/40 transition hover:text-white"
                    >
                      💬 {post.comments?.length || 0}
                    </button>
                  </div>

                  {/* Comments */}
                  {expandedComments[post._id] && (
                    <div className="mt-4 space-y-3">
                      {post.comments?.map((c) => (
                        <div
                          key={c._id}
                          className="flex items-start gap-2 rounded-xl bg-white/5 px-4 py-3"
                        >
                          <Avatar
                            name={c.user?.name}
                            avatar={c.user?.avatar}
                            size="h-7 w-7"
                          />
                          <div className="flex-1">
                            <span
                              className="cursor-pointer text-xs font-semibold text-white/70 hover:underline"
                              onClick={() => navigate(`/profile/${c.user?._id}`)}
                            >
                              {c.user?.name}
                            </span>
                            <p className="mt-0.5 text-xs text-white/50">{c.text}</p>
                          </div>
                          {c.user?._id === currentUser._id && (
                            <button
                              onClick={() =>
                                handleDeleteComment(post._id, c._id)
                              }
                              className="text-xs text-red-400/50 hover:text-red-400"
                            >
                              🗑
                            </button>
                          )}
                        </div>
                      ))}
                      <div className="flex gap-2 pt-1">
                        <input
                          value={commentTexts[post._id] || ""}
                          onChange={(e) =>
                            setCommentTexts((prev) => ({
                              ...prev,
                              [post._id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleComment(post._id)
                          }
                          placeholder="Write a comment..."
                          className="flex-1 rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-xs text-white placeholder-white/30 outline-none focus:border-[#9c3025]"
                        />
                        <button
                          onClick={() => handleComment(post._id)}
                          className="rounded-xl bg-[#9c3025] px-4 py-2 text-xs font-semibold text-white hover:bg-[#84281e]"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-[24px] border border-white/10 bg-[#1a1a1a] p-8 text-center shadow-2xl">
            <p className="text-2xl">🗑️</p>
            <h2 className="mt-3 text-lg font-bold text-white">Delete Post?</h2>
            <p className="mt-2 text-sm text-white/50">
              This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 rounded-xl border border-white/10 py-3 text-sm text-white/60 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

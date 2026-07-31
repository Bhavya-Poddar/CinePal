import { useEffect, useState } from "react";
import {
  getPosts,
  createPost,
  likePost,
  addComment,
} from "../services/communityService";
import MoviePicker from "./MoviePicker";
import { formatDistanceToNow } from "date-fns";

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [commentText, setCommentText] = useState({});

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    try {
      const data = await getPosts();
      setPosts(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handlePost() {
    if (!text.trim()) return;

    try {
      const newPost = await createPost({
        text,
        movie: selectedMovie,
      });

      setPosts((prev) => [newPost, ...prev]);
      setText("");
      setSelectedMovie(null);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleLike(postId) {
    try {
      const updatedPost = await likePost(postId);

      setPosts((prev) =>
        prev.map((post) =>
          post._id === updatedPost._id ? updatedPost : post
        )
      );
    } catch (err) {
      console.error(err);
    }
  }
  
  async function handleComment(postId) {
  const text = commentText[postId];

  if (!text?.trim()) return;

  try {
    const updatedPost = await addComment(postId, text);

    setPosts((prev) =>
      prev.map((post) =>
        post._id === updatedPost._id ? updatedPost : post
      )
    );

    setCommentText((prev) => ({
      ...prev,
      [postId]: "",
    }));
  } catch (err) {
    console.error(err);
  }
}

  return (
    <div className="min-h-screen bg-black px-6 py-28 text-white md:px-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-10 text-5xl font-bold">
          Community
        </h1>

        {/* Create Post */}
        <div className="mb-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's on your mind?"
            rows={4}
            className="w-full resize-none rounded-xl border border-zinc-700 bg-black p-4 outline-none transition focus:border-[#9c3025]"
          />

          {/* Selected Movie Preview */}
          {selectedMovie && (
            <div className="mt-5 flex items-center gap-4 rounded-xl border border-zinc-700 bg-black p-3">
              <img
                src={`https://image.tmdb.org/t/p/w200${selectedMovie.poster}`}
                alt={selectedMovie.title}
                className="h-20 rounded-lg"
              />

              <div className="flex-1">
                <h3 className="font-semibold text-white">
                  🎬 {selectedMovie.title}
                </h3>

                <p className="text-sm text-gray-400">
                  {selectedMovie.releaseDate}
                </p>
              </div>

              <button
                onClick={() => setSelectedMovie(null)}
                className="text-red-500 hover:text-red-400"
              >
                ✕
              </button>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={() => setPickerOpen(true)}
              className="rounded-lg border border-zinc-700 px-4 py-2 transition hover:border-[#9c3025]"
            >
              🎬 Attach Movie
            </button>

            <button
              onClick={handlePost}
              className="rounded-lg bg-[#9c3025] px-6 py-3 font-medium transition hover:bg-[#b53a2d]"
            >
              Post
            </button>
          </div>
        </div>

        {/* Feed */}
        <div className="space-y-6">
          {posts.map((post) => (
            <div
              key={post._id}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition-all duration-300 hover:border-[#9c3025] hover:shadow-lg hover:shadow-[#9c3025]/10"
            >
              {/* Header */}
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9c3025] text-lg font-bold">
                  {post.user?.name?.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h2 className="text-lg font-semibold">
                    {post.user?.name}
                  </h2>

                  <p className="text-sm text-gray-500">
                    {formatDistanceToNow(
                      new Date(post.createdAt),
                      { addSuffix: true }
                    )}
                  </p>
                </div>
              </div>

              {/* Post Content */}
              <p className="mt-5 text-[17px] leading-8 text-gray-200">
                {post.text}
              </p>

              {/* Attached Movie */}
              {post.movie && (
                <div className="mt-5 flex items-center gap-4 rounded-xl border border-zinc-700 bg-black p-3">
                  <img
                    src={`https://image.tmdb.org/t/p/w200${post.movie.poster}`}
                    alt={post.movie.title}
                    className="h-24 rounded-lg"
                  />

                  <div>
                    <h3 className="font-semibold text-white">
                      🎬 {post.movie.title}
                    </h3>

                    <p className="text-sm text-gray-400">
                      {post.movie.releaseDate}
                    </p>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex items-center gap-8 border-t border-zinc-800 pt-5">
                <button
                  onClick={() => handleLike(post._id)}
                  className="flex items-center gap-2 text-red-500 transition hover:scale-105"
                >
                  ❤️
                  <span>{post.likes?.length || 0}</span>
                </button>

                <button className="flex items-center gap-2 text-gray-400 transition hover:text-white">
                  💬
                  <span>{post.comments?.length || 0}</span>
                </button>
              </div>
              {/* Comments */}
<div className="mt-6 border-t border-zinc-800 pt-5">

  {post.comments?.map((comment) => (
    <div
      key={comment._id}
      className="mb-4 rounded-lg bg-black p-3"
    >
      <p className="font-semibold text-sm">
        {comment.user?.name}
      </p>

      <p className="mt-1 text-gray-300">
        {comment.text}
      </p>
    </div>
  ))}

  <div className="mt-4 flex gap-3">
    <input
      type="text"
      placeholder="Write a comment..."
      value={commentText[post._id] || ""}
      onChange={(e) =>
        setCommentText((prev) => ({
          ...prev,
          [post._id]: e.target.value,
        }))
      }
      className="flex-1 rounded-lg border border-zinc-700 bg-black p-3 outline-none focus:border-[#9c3025]"
    />

    <button
      onClick={() => handleComment(post._id)}
      className="rounded-lg bg-[#9c3025] px-5 hover:bg-[#b53a2d]"
    >
      Post
    </button>
  </div>

</div>
            </div>
          ))}
        </div>

        <MoviePicker
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          onSelect={(movie) => setSelectedMovie(movie)}
        />
      </div>
    </div>
  );
}
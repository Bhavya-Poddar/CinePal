const Post = require("../models/Post");
const Notification = require("../models/Notification");

// GET all posts — newest first
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "name email avatar")
      .populate("comments.user", "name avatar")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET trending posts — sorted by likes + comments + recency
const getTrendingPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "name email avatar")
      .populate("comments.user", "name avatar");

    const scored = posts.map((post) => ({
      ...post.toObject(),
      score:
        post.likes.length * 3 +
        post.comments.length * 2 +
        (Date.now() - new Date(post.createdAt).getTime()) / -1000000,
    }));

    scored.sort((a, b) => b.score - a.score);
    res.json(scored);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CREATE post
const createPost = async (req, res) => {
  try {
    const { text, movie, rating } = req.body;
    const post = await Post.create({
      user: req.user._id,
      text,
      movie: movie || null,
      rating: rating || null,
    });
    const populated = await post.populate("user", "name email avatar");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// EDIT post — only owner, only text and rating
const editPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    if (req.body.text !== undefined) post.text = req.body.text;
    if (req.body.rating !== undefined) post.rating = req.body.rating;
    await post.save();

    const populated = await post.populate("user", "name email avatar");
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE post — only owner
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: "Post deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LIKE / UNLIKE post
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const alreadyLiked = post.likes.includes(req.user._id);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
    } else {
      post.likes.push(req.user._id);
      // Create notification if not liking own post
      if (post.user.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: post.user,
          sender: req.user._id,
          type: "like",
          post: post._id,
          message: `${req.user.name} liked your post`,
        });
      }
    }

    await post.save();
    const populated = await post
      .populate("user", "name email avatar")
      .then((p) => p.populate("comments.user", "name avatar"));
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ADD comment
const addComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({ user: req.user._id, text: req.body.text });
    await post.save();

    // Notify post owner
    if (post.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: "comment",
        post: post._id,
        message: `${req.user.name} commented on your post`,
      });
    }

    const populated = await post
      .populate("user", "name email avatar")
      .then((p) => p.populate("comments.user", "name avatar"));
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE comment — only comment owner
const deleteComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    if (comment.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    post.comments = post.comments.filter(
      (c) => c._id.toString() !== req.params.commentId
    );
    await post.save();

    const populated = await post
      .populate("user", "name email avatar")
      .then((p) => p.populate("comments.user", "name avatar"));
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET posts by user
const getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({ user: req.params.userId })
      .populate("user", "name email avatar")
      .populate("comments.user", "name avatar")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getPosts,
  getTrendingPosts,
  createPost,
  editPost,
  deletePost,
  likePost,
  addComment,
  deleteComment,
  getUserPosts,
};

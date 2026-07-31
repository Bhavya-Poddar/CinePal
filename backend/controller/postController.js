const Post = require("../models/post");

// Create a new post
exports.createPost = async (req, res) => {
  try {
    const { text, movie } = req.body;

    let post = await Post.create({
      user: req.user.id,
      text,
      movie,
    });

    post = await Post.findById(post._id).populate(
      "user",
      "name email"
    );

    res.status(201).json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to create post",
    });
  }
};
// Get all posts
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to fetch posts",
    });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const userId = req.user.id;

    const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId
      );
    } else {
      post.likes.push(userId);
    }

    await post.save();

    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to like post",
    });
  }
};


exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty",
      });
    }

    const post = await Post.findById(req.params.id).populate(
      "user",
      "name email"
    );

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    post.comments.push({
      user: req.user.id,
      text,
    });

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate("user", "name email")
      .populate("comments.user", "name email");

    res.json(updatedPost);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to add comment",
    });
  }
};
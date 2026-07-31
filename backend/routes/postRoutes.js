const express = require("express");
const router = express.Router();

const auth = require("../middleware/AuthMiddleware");

const {
  createPost,
  getPosts,
  likePost,
  addComment,
} = require("../controller/postController");

// Create a post
router.post("/", auth, createPost);

// Get all posts
router.get("/", auth, getPosts);

// Like / Unlike a post
router.put("/like/:id", auth, likePost);
router.post("/comment/:id", auth, addComment);

module.exports = router;
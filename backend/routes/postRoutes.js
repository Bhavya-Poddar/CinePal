const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  getPosts,
  getTrendingPosts,
  createPost,
  editPost,
  deletePost,
  likePost,
  addComment,
  deleteComment,
  getUserPosts,
} = require("../controller/postController");
 
router.get("/", protect, getPosts);
router.get("/trending", protect, getTrendingPosts);
router.get("/user/:userId", protect, getUserPosts);
router.post("/", protect, createPost);
router.put("/:id", protect, editPost);
router.delete("/:id", protect, deletePost);
router.put("/like/:id", protect, likePost);
router.post("/comment/:id", protect, addComment);
router.delete("/:postId/comment/:commentId", protect, deleteComment);
 
module.exports = router;
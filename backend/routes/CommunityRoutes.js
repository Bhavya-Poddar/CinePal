const express = require("express");
const protect = require("../middleware/AuthMiddleware");
const controller = require("../controller/communityController");

const router = express.Router();
router.use(protect);
router.get("/", controller.discoverCommunities);
router.get("/activity", controller.discoverCommunities);
router.post("/ensure", controller.ensureCommunity);
router.get("/:movieId", controller.getCommunity);
router.post("/:movieId/join", controller.joinCommunity);
router.delete("/:movieId/join", controller.leaveCommunity);
router.get("/:movieId/posts", controller.listPosts);
router.post("/:movieId/posts", controller.createPost);
router.put("/:movieId/posts/:postId", controller.editPost);
router.delete("/:movieId/posts/:postId", controller.deletePost);
router.put("/:movieId/posts/:postId/like", controller.togglePostLike);
router.post("/:movieId/posts/:postId/comments", controller.addComment);
router.put("/:movieId/posts/:postId/comments/:commentId", controller.editComment);
router.delete("/:movieId/posts/:postId/comments/:commentId", controller.deleteComment);
router.put("/:movieId/posts/:postId/comments/:commentId/like", controller.toggleCommentLike);
router.get("/:movieId/chat", controller.getChatHistory);
router.put("/:movieId/chat/:messageId/reaction", controller.communityChatReaction);

module.exports = router;

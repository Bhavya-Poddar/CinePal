const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  followUser,
  unfollowUser,
  getFollowers,
  getUserProfile,
} = require("../controller/followController");
 
router.get("/profile/:id", protect, getUserProfile);
router.post("/follow/:id", protect, followUser);
router.post("/unfollow/:id", protect, unfollowUser);
router.get("/followers/:id", protect, getFollowers);
 
module.exports = router;
 
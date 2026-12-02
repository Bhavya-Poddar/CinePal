const express = require("express");
const router = express.Router();
const protect = require("../middleware/AuthMiddleware");
const {
  followUser,
  unfollowUser,
  getFollowers,
  getUserProfile,
} = require("../controller/Followcontroller");
 
router.get("/profile/:id", protect, getUserProfile);
router.post("/follow/:id", protect, followUser);
router.post("/unfollow/:id", protect, unfollowUser);
router.get("/followers/:id", protect, getFollowers);
 
module.exports = router;
 

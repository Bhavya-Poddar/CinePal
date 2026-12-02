const User = require("../models/user");
const Notification = require("../models/Notification");
const { createNotification } = require("../services/notifications");
 
// FOLLOW user
const followUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: "Cannot follow yourself" });
 
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);
 
    if (!userToFollow) return res.status(404).json({ message: "User not found" });
 
    if (currentUser.following.includes(req.params.id))
      return res.status(400).json({ message: "Already following" });
 
    currentUser.following.push(req.params.id);
    userToFollow.followers.push(req.user._id);
 
    await currentUser.save();
    await userToFollow.save();
 
    await createNotification({
      io: req.app.get("io"),
      recipient: userToFollow._id,
      sender: req.user._id,
      type: "follow",
      message: `${req.user.name} started following you`,
      targetUrl: `/profile/${req.user._id}`,
      entityType: "user", entityId: String(req.user._id), dedupeKey: `follow:${req.user._id}:${userToFollow._id}`,
    });
 
    res.json({ message: "Followed successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
 
// UNFOLLOW user
const unfollowUser = async (req, res) => {
  try {
    const userToUnfollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);
 
    if (!userToUnfollow) return res.status(404).json({ message: "User not found" });
 
    currentUser.following = currentUser.following.filter(
      (id) => id.toString() !== req.params.id
    );
    userToUnfollow.followers = userToUnfollow.followers.filter(
      (id) => id.toString() !== req.user._id.toString()
    );
 
    await currentUser.save();
    await userToUnfollow.save();
 
    res.json({ message: "Unfollowed successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
 
// GET followers of a user
const getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate(
      "followers",
      "name email avatar"
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user.followers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
 
// GET user profile
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("name username avatar bio coverImage createdAt favouriteGenres favouriteMovies followers following")
      .populate("followers", "name username avatar")
      .populate("following", "name username avatar");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
 
module.exports = { followUser, unfollowUser, getFollowers, getUserProfile };

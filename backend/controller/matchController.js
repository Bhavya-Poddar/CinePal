const mongoose = require("mongoose");
const User = require("../models/user");
const FriendRequest = require("../models/FriendRequest");
const Post = require("../models/post");
const { getFriendIds } = require("../services/friendship");
const { calculateTasteMatch } = require("../services/tasteMatch");

async function recommendations(req, res) {
  try {
    const current = await User.findById(req.user._id).select("favouriteMovies favouriteGenres favouriteDirectors favouriteActors ratings blockedUsers dismissedRecommendations matchmakingEnabled").lean();
    // Older account documents predate this preference; treat an unset value as
    // enabled and only suppress recommendations after an explicit opt-out.
    if (current.matchmakingEnabled === false) return res.json({ recommendations: [], matchEnabled: false });
    const friends = await getFriendIds(req.user._id);
    const excluded = [...new Set([String(req.user._id), ...friends.map(String), ...(current.blockedUsers || []).map(String), ...(current.dismissedRecommendations || []).map(String)])];
    const minScore = Math.min(100, Math.max(0, Number.parseInt(req.query.minScore, 10) || 0));
    const genre = String(req.query.genre || "").trim().toLowerCase().slice(0, 60);
    const query = String(req.query.q || "").trim().slice(0, 60);
    const mutualOnly = req.query.mutualFriends === "true";
    const candidates = await User.find({ _id: { $nin: excluded }, blockedUsers: { $ne: req.user._id }, matchmakingEnabled: { $ne: false }, $or: [{ profileVisibility: { $exists: false } }, { profileVisibility: "public" }] })
      .select("name username avatar bio favouriteMovies favouriteGenres favouriteDirectors favouriteActors ratings followers following isOnline lastSeen createdAt")
      .limit(500).lean();
    const ratingUserIds = [req.user._id, ...candidates.map((candidate) => candidate._id)];
    const ratedPosts = await Post.find({ user: { $in: ratingUserIds }, community: null, rating: { $ne: null }, "movie.id": { $exists: true, $ne: "" } }).select("user movie.id rating").lean();
    const ratingsByUser = new Map(ratingUserIds.map((id) => [String(id), []]));
    ratedPosts.forEach((post) => ratingsByUser.get(String(post.user))?.push({ movieId: String(post.movie?.id), rating: Number(post.rating) }));
    current.ratings = ratingsByUser.get(String(req.user._id)) || [];
    const poolIds = candidates.map((candidate) => candidate._id);
    const related = poolIds.length ? await FriendRequest.find({ status: "accepted", $or: [{ requester: { $in: [...friends, req.user._id] } }, { recipient: { $in: [...friends, req.user._id] } }] }).select("requester recipient").lean() : [];
    const myFriends = new Set(friends.map(String));
    const candidateFriends = new Map(poolIds.map((id) => [String(id), new Set()]));
    related.forEach(({ requester, recipient }) => {
      const a = String(requester), b = String(recipient);
      if (candidateFriends.has(a)) candidateFriends.get(a).add(b);
      if (candidateFriends.has(b)) candidateFriends.get(b).add(a);
    });
    const rows = candidates.map((candidate) => {
      const taste = calculateTasteMatch(current, { ...candidate, ratings: ratingsByUser.get(String(candidate._id)) || [] });
      const mutualIds = [...(candidateFriends.get(String(candidate._id)) || [])].filter((id) => myFriends.has(id));
      return { user: { _id: candidate._id, name: candidate.name, username: candidate.username, avatar: candidate.avatar, bio: candidate.bio, isOnline: candidate.isOnline, lastSeen: candidate.lastSeen, createdAt: candidate.createdAt }, ...taste, mutualFriends: mutualIds, mutualFriendsCount: mutualIds.length };
    }).filter((row) => row.score >= minScore)
      .filter((row) => !genre || row.sharedGenres.includes(genre))
      .filter((row) => !mutualOnly || row.mutualFriendsCount > 0)
      .filter((row) => !query || row.user.username?.toLowerCase().includes(query.toLowerCase()) || row.user.name?.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => b.score - a.score || b.confidence - a.confidence || String(a.user._id).localeCompare(String(b.user._id)))
      .slice(0, 60);
    const mutualIds = [...new Set(rows.map((row) => String(row.user._id)))];
    const sharedFriendIds = [...new Set(rows.flatMap((row) => row.mutualFriends))];
    const sharedFriends = sharedFriendIds.length ? await User.find({ _id: { $in: sharedFriendIds } }).select("name username avatar").lean() : [];
    const sharedFriendMap = new Map(sharedFriends.map((friend) => [String(friend._id), friend]));
    const requests = mutualIds.length ? await FriendRequest.find({ status: "pending", $or: [{ requester: req.user._id, recipient: { $in: mutualIds } }, { recipient: req.user._id, requester: { $in: mutualIds } }] }).select("_id requester recipient status").lean() : [];
    const friendship = new Map(requests.map((entry) => [String(entry.requester) === String(req.user._id) ? String(entry.recipient) : String(entry.requester), { state: String(entry.requester) === String(req.user._id) ? "outgoing" : "incoming", requestId: String(entry._id) }]));
    const actorNames = current.favouriteMovies || [];
    const names = new Map(actorNames.map((value) => { try { const item = JSON.parse(value); return [String(item.id), item]; } catch { return [String(value), { title: String(value) }]; } }));
    const response = rows.map((row) => {
      const ids = row.sharedMovies;
      const sharedMovieDetails = ids.map((id) => names.get(id)).filter(Boolean).map((movie) => ({ id: String(movie.id || movie.movieId || ""), title: movie.title || movie.name || "Movie", poster: movie.poster || movie.poster_path || "" }));
      const sharedMovieTitles = sharedMovieDetails.map((movie) => movie.title);
      const sharedCount = ids.length;
      const explanations = [];
      if (sharedCount) explanations.push(`You share ${sharedCount} favorite ${sharedCount === 1 ? "movie" : "movies"}`);
      if (row.sharedGenres.length) explanations.push(`You both enjoy ${row.sharedGenres.slice(0, 3).join(", ")}`);
      if (row.sharedDirectors.length) explanations.push(`You both follow ${row.sharedDirectors.slice(0, 2).join(", ")}`);
      if (row.sharedActors.length) explanations.push(`You both enjoy ${row.sharedActors.slice(0, 2).join(", ")}`);
      if (row.sharedRatings) explanations.push(`You both rated ${row.sharedRatings} of the same films`);
      const mutualFriends = [...(candidateFriends.get(String(row.user._id)) || [])].filter((id) => myFriends.has(id));
      return { ...row, sharedMovieTitles, sharedMovieDetails, mutualFriends: mutualFriends.map((id) => sharedFriendMap.get(id)).filter(Boolean), friendship: friendship.get(String(row.user._id)) || { state: "none", requestId: null }, explanations };
    });
    return res.json({ recommendations: response, matchEnabled: true, filters: { minScore, genre, q: query, mutualFriends: mutualOnly } });
  } catch (_error) { return res.status(500).json({ message: "Unable to generate movie taste matches" }); }
}

async function dismissRecommendation(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.userId) || String(req.params.userId) === String(req.user._id)) return res.status(400).json({ message: "Invalid recommendation" });
  try {
    await User.updateOne({ _id: req.user._id }, { $addToSet: { dismissedRecommendations: req.params.userId } });
    return res.json({ message: "Recommendation dismissed" });
  } catch (_error) { return res.status(500).json({ message: "Unable to dismiss recommendation" }); }
}

async function preferences(req, res) {
  if (typeof req.body.matchmakingEnabled !== "boolean" || !["public", "friends"].includes(req.body.profileVisibility)) return res.status(400).json({ message: "Choose valid matching and profile privacy settings" });
  try {
    await User.findByIdAndUpdate(req.user._id, { $set: { matchmakingEnabled: req.body.matchmakingEnabled, profileVisibility: req.body.profileVisibility } });
    return res.json({ matchmakingEnabled: req.body.matchmakingEnabled, profileVisibility: req.body.profileVisibility });
  } catch (_error) { return res.status(500).json({ message: "Unable to update match settings" }); }
}

async function blockUser(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.userId) || String(req.params.userId) === String(req.user._id)) return res.status(400).json({ message: "Invalid user id" });
  try {
    const target = await User.findById(req.params.userId).select("_id");
    if (!target) return res.status(404).json({ message: "User not found" });
    await User.updateOne({ _id: req.user._id }, { $addToSet: { blockedUsers: target._id }, $pull: { dismissedRecommendations: target._id } });
    return res.json({ message: "User blocked" });
  } catch (_error) { return res.status(500).json({ message: "Unable to block user" }); }
}

async function unblockUser(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.userId)) return res.status(400).json({ message: "Invalid user id" });
  try { await User.updateOne({ _id: req.user._id }, { $pull: { blockedUsers: req.params.userId } }); return res.json({ message: "User unblocked" }); }
  catch (_error) { return res.status(500).json({ message: "Unable to unblock user" }); }
}

module.exports = { recommendations, dismissRecommendation, preferences, blockUser, unblockUser };

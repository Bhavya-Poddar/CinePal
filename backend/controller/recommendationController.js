const mongoose = require("mongoose");
const MovieRecommendation = require("../models/MovieRecommendation");
const { areFriends } = require("../services/friendship");
const { createNotification } = require("../services/notifications");
const rewardAmount = () => { const value = Number.parseInt(process.env.RECOMMENDATION_LIKE_POINTS, 10); return Number.isInteger(value) && value > 0 && value <= 1000 ? value : 10; };

const movieData = (value) => {
  if (!value || !/^\d{1,12}$/.test(String(value.id || ""))) return null;
  const poster = typeof value.poster_path === "string" && /^\/[-A-Za-z0-9_./]+$/.test(value.poster_path) ? value.poster_path : "";
  return {
    id: String(value.id),
    title: String(value.title || "").replace(/<[^>]*>/g, "").trim().slice(0, 180),
    poster,
    releaseDate: String(value.release_date || "").slice(0, 20),
    rating: Number.isFinite(Number(value.vote_average)) ? Math.max(0, Math.min(10, Number(value.vote_average))) : null,
  };
};

async function send(req, res) {
  const { recipientId, movie, note = "" } = req.body || {};
  if (!mongoose.isValidObjectId(recipientId) || String(recipientId) === String(req.user._id)) return res.status(400).json({ message: "Choose a valid friend" });
  const safeMovie = movieData(movie);
  if (!safeMovie?.title) return res.status(400).json({ message: "Choose a valid movie from search" });
  if (typeof note !== "string" || note.length > 500) return res.status(400).json({ message: "The note must be 500 characters or fewer" });
  try {
    if (!(await areFriends(req.user._id, recipientId))) return res.status(403).json({ message: "Movie recommendations are for accepted friends" });
    const created = await MovieRecommendation.create({ sender: req.user._id, recipient: recipientId, movie: safeMovie, note: note.replace(/<[^>]*>/g, "").trim() });
    const recommendation = await MovieRecommendation.findById(created._id).populate("sender", "name username avatar").populate("recipient", "name username avatar").lean();
    await createNotification({ io: req.app.get("io"), sender: req.user._id, recipient: recipientId, type: "movie_recommendation", message: `${req.user.name} recommended ${safeMovie.title}`, targetUrl: "/recommendations", entityType: "movie_recommendation", entityId: String(created._id), dedupeKey: `movie-recommendation:${created._id}` });
    req.app.get("io")?.to(`user:${recipientId}`).emit("recommendation:new", recommendation);
    return res.status(201).json(recommendation);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You already recommended this movie to this friend" });
    return res.status(error.status || 500).json({ message: error.status ? error.message : "Unable to send movie recommendation" });
  }
}

async function list(req, res) {
  const box = req.query.box === "sent" ? "sent" : "received";
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 50);
  const filter = box === "sent" ? { sender: req.user._id } : { recipient: req.user._id };
  if (req.query.before && !mongoose.isValidObjectId(req.query.before)) return res.status(400).json({ message: "Invalid cursor" });
  if (req.query.before) {
    const cursor = await MovieRecommendation.findOne({ _id: req.query.before, ...filter }).select("createdAt").lean();
    if (!cursor) return res.status(400).json({ message: "Invalid cursor" });
    filter.$or = [{ createdAt: { $lt: cursor.createdAt } }, { createdAt: cursor.createdAt, _id: { $lt: cursor._id } }];
  }
  try {
    const rows = await MovieRecommendation.find(filter).populate("sender", "name username avatar").populate("recipient", "name username avatar").sort({ createdAt: -1, _id: -1 }).limit(limit + 1).lean();
    const hasMore = rows.length > limit;
    const items = rows.slice(0, limit);
    if (box === "received") {
      const ids = items.filter((item) => item.status === "sent").map((item) => item._id);
      if (ids.length) await MovieRecommendation.updateMany({ _id: { $in: ids }, recipient: req.user._id, status: "sent" }, { $set: { status: "viewed", viewedAt: new Date() } });
      items.forEach((item) => { if (item.status === "sent") { item.status = "viewed"; item.viewedAt = new Date(); } });
    }
    return res.json({ recommendations: items, hasMore, nextBefore: items.at(-1)?._id || null });
  } catch (_error) { return res.status(500).json({ message: "Unable to load movie recommendations" }); }
}

async function transition(req, res, action) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid recommendation" });
  try {
    if (action === "liked") return await likeRecommendation(req, res);
    const filter = { _id: req.params.id, recipient: req.user._id };
    filter.status = { $in: ["sent", "viewed"] };
    const field = action === "saved" ? "savedAt" : action === "dismissed" ? "dismissedAt" : "viewedAt";
    const updated = await MovieRecommendation.findOneAndUpdate(filter, { $set: { status: action, [field]: new Date() } }, { returnDocument: "after" });
    if (!updated) {
      const existing = await MovieRecommendation.findOne({ _id: req.params.id, recipient: req.user._id }).lean();
      if (!existing) return res.status(404).json({ message: "Recommendation not found" });
      if (existing.status === action) {
        if (action === "saved") await require("../models/user").updateOne({ _id: req.user._id }, { $addToSet: { watchlist: existing.movie.id } });
        return res.json({ recommendation: existing, alreadyProcessed: true });
      }
      return res.status(409).json({ message: "This recommendation can no longer be updated" });
    }
    if (action === "saved") await require("../models/user").updateOne({ _id: req.user._id }, { $addToSet: { watchlist: updated.movie.id } });
    return res.json({ recommendation: updated });
  } catch (error) {
    console.error("[recommendations.transition]", error.message);
    return res.status(500).json({ message: error.message?.includes("Transaction") ? "Points require a MongoDB replica set transaction. Configure MongoDB Atlas or a replica set." : "Unable to update movie recommendation" });
  }
}

async function likeRecommendation(req, res) {
  const points = rewardAmount();
  let recommendation;
  try {
    recommendation = await MovieRecommendation.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id, status: { $in: ["sent", "viewed"] } }, { $set: { status: "liked", likedAt: new Date() } }, { returnDocument: "after" });
  } catch (_error) { return res.status(500).json({ message: "Unable to update movie recommendation" }); }
  if (!recommendation) {
    const existing = await MovieRecommendation.findOne({ _id: req.params.id, recipient: req.user._id });
    if (!existing) return res.status(404).json({ message: "Recommendation not found" });
    if (existing.status === "liked") recommendation = existing;
    else return res.status(409).json({ message: "Only active recommendations can be liked" });
  }
  const rewardResult = await awardRecommendationPoints(recommendation);
  await MovieRecommendation.updateOne({ _id: recommendation._id, rewardGrantedAt: null }, { $set: { rewardGrantedAt: new Date() } });
  const populated = await MovieRecommendation.findById(recommendation._id).populate("sender", "name username avatar").lean();
  const io = req.app.get("io");
  await createNotification({ io, sender: req.user._id, recipient: recommendation.sender, type: "recommendation_liked", message: `Your friend liked ${recommendation.movie.title} (+${points} CinePal points)`, targetUrl: "/recommendations?box=sent", entityType: "movie_recommendation", entityId: String(recommendation._id), dedupeKey: `recommendation-liked:${recommendation._id}`, idempotent: true });
  if (rewardResult.awarded) await createNotification({ io, sender: recommendation.sender, recipient: recommendation.sender, type: "points", message: `You earned ${points} CinePal points`, targetUrl: "/shop", entityType: "movie_recommendation", entityId: String(recommendation._id), dedupeKey: `points:recommendation:${recommendation._id}`, allowSelf: true, idempotent: true });
  io?.to(`user:${recommendation.sender}`).emit("recommendation:liked", populated);
  io?.to(`user:${recommendation.sender}`).emit("points:updated", { points: rewardResult.balance });
  return res.json({ recommendation: populated, reward: rewardResult.awarded ? points : 0, alreadyProcessed: !rewardResult.awarded });
}

async function awardRecommendationPoints(recommendation) {
  const User = require("../models/user");
  const Points = require("../models/points");
  const amount = rewardAmount();
  const idempotencyKey = `recommendation:${recommendation._id}:liked`;
  const entry = { _id: new mongoose.Types.ObjectId(), idempotencyKey, amount, type: "earned", reason: `Friend liked ${recommendation.movie.title}`, relatedType: "recommendation", relatedId: recommendation._id, relatedTitle: recommendation.movie.title };
  const createdAt = new Date();
  const user = await User.findOneAndUpdate(
    { _id: recommendation.sender, "pointsLedger.idempotencyKey": { $ne: idempotencyKey } },
    [{ $set: {
      points: { $add: [{ $ifNull: ["$points", 0] }, amount] },
      pointsLedger: { $concatArrays: [
        { $ifNull: ["$pointsLedger", []] },
        [{ $mergeObjects: [entry, { balanceAfter: { $add: [{ $ifNull: ["$points", 0] }, amount] }, createdAt }] }],
      ] },
    } }],
    { returnDocument: "after", updatePipeline: true }
  );
  if (!user) {
    const existing = await User.findById(recommendation.sender).select("points pointsLedger").lean();
    if (!existing) throw new Error("Recommendation sender not found");
    return { awarded: false, balance: existing.points || 0 };
  }
  const ledgerEntry = user.pointsLedger.find((item) => item.idempotencyKey === idempotencyKey);
  if (ledgerEntry) await Points.updateOne({ idempotencyKey }, { $setOnInsert: { userId: recommendation.sender, ...entry, balanceAfter: ledgerEntry.balanceAfter } }, { upsert: true }).catch((error) => console.error("[recommendation.ledger-mirror]", error.message));
  return { awarded: true, balance: user.points || 0 };
}

async function markViewed(req, res) { return transition(req, res, "viewed"); }
async function like(req, res) { return transition(req, res, "liked"); }
async function save(req, res) { return transition(req, res, "saved"); }
async function dismiss(req, res) { return transition(req, res, "dismissed"); }

module.exports = { send, list, markViewed, like, save, dismiss };

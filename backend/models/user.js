const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    username: { type: String, lowercase: true, trim: true, unique: true, sparse: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    age: { type: Number },
    gender: { type: String, enum: ["male", "female", "other"] },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 280 },
    coverImage: { type: String, default: "", maxlength: 1000 },
    onboardingCompleted: { type: Boolean, default: false },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: null },

    favouriteMovies: [String],
    favouriteGenres: [String],
    favouriteDirectors: [String],
    favouriteActors: [String],
    ratings: [{ movieId: String, rating: { type: Number, min: 0, max: 10 } }],
    matchmakingEnabled: { type: Boolean, default: true },
    profileVisibility: { type: String, enum: ["public", "friends"], default: "public" },
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    dismissedRecommendations: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // ADD THIS
    watchlist: {
      type: [String],
      default: [],
    },

    points: { type: Number, default: 0, min: 0 },
    pointsLedger: [{
      idempotencyKey: { type: String, required: true },
      amount: { type: Number, required: true, min: 1 },
      type: { type: String, enum: ["earned", "redeemed"], required: true },
      reason: { type: String, required: true, maxlength: 240 },
      relatedType: { type: String, enum: ["recommendation", "purchase"], required: true },
      relatedId: { type: mongoose.Schema.Types.ObjectId, required: true },
      relatedTitle: { type: String, maxlength: 180 },
      balanceAfter: { type: Number, required: true, min: 0 },
      createdAt: { type: Date, default: Date.now },
    }],
    redeemedPurchaseIds: [{ type: String }],
    equippedRewards: [{ type: mongoose.Schema.Types.ObjectId, ref: "ShopItem" }],
    isMatched: { type: Boolean, default: false },

    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

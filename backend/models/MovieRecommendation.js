const mongoose = require("mongoose");

const movieRecommendationSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  movie: {
    id: { type: String, required: true, match: /^\d{1,12}$/ },
    title: { type: String, required: true, maxlength: 180 },
    poster: { type: String, default: "", maxlength: 300 },
    releaseDate: { type: String, default: "", maxlength: 20 },
    rating: { type: Number, min: 0, max: 10, default: null },
  },
  note: { type: String, default: "", maxlength: 500 },
  status: { type: String, enum: ["sent", "viewed", "liked", "saved", "dismissed"], default: "sent", index: true },
  viewedAt: { type: Date, default: null },
  likedAt: { type: Date, default: null },
  savedAt: { type: Date, default: null },
  dismissedAt: { type: Date, default: null },
  rewardGrantedAt: { type: Date, default: null },
}, { timestamps: true });

movieRecommendationSchema.index({ sender: 1, recipient: 1, "movie.id": 1 }, { unique: true });
movieRecommendationSchema.index({ recipient: 1, createdAt: -1 });
movieRecommendationSchema.index({ sender: 1, createdAt: -1 });

module.exports = mongoose.model("MovieRecommendation", movieRecommendationSchema);

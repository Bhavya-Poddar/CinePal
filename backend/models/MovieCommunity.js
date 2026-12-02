const mongoose = require("mongoose");

const movieCommunitySchema = new mongoose.Schema({
  tmdbId: { type: Number, required: true, unique: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  posterPath: { type: String, default: "", maxlength: 300 },
  backdropPath: { type: String, default: "", maxlength: 300 },
  releaseDate: { type: String, default: "", maxlength: 20 },
  overview: { type: String, default: "", maxlength: 5000 },
  voteAverage: { type: Number, default: 0, min: 0, max: 10 },
  genreIds: { type: [Number], default: [] },
  lastActivityAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true });

module.exports = mongoose.model("MovieCommunity", movieCommunitySchema);

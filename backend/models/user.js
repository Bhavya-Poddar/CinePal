const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    age: { type: Number },
    gender: { type: String, enum: ["male", "female", "other"] },
    avatar: { type: String, default: "" },

    favouriteMovies: [String],
    favouriteGenres: [String],
    favouriteActors: [String],

    // ADD THIS
    watchlist: {
      type: [String],
      default: [],
    },

    points: { type: Number, default: 0 },
    isMatched: { type: Boolean, default: false },

    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
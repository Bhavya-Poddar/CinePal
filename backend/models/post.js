const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true, maxlength: 2000 },
  parentComment: { type: mongoose.Schema.Types.ObjectId, default: null },
  isSpoiler: { type: Boolean, default: false },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  createdAt: { type: Date, default: Date.now },
}, { timestamps: false });

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      maxlength: 5000,
    },
    community: { type: mongoose.Schema.Types.ObjectId, ref: "MovieCommunity", default: null, index: true },
    postType: { type: String, enum: ["discussion", "question", "theory", "review", "scene"], default: "discussion" },
    isSpoiler: { type: Boolean, default: false },
    text: {
      type: String,
      required: true,
    },
    movie: {
      id: String,
      title: String,
      poster: String,
      releaseDate: String,
    },
    rating: {
      type: Number,
      min: 1,
      max: 10,
      default: null,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    comments: [commentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);

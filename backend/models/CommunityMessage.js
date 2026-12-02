const mongoose = require("mongoose");

const communityMessageSchema = new mongoose.Schema({
  community: { type: mongoose.Schema.Types.ObjectId, ref: "MovieCommunity", required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  content: { type: String, required: true, maxlength: 2000 },
  isSpoiler: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
  reactions: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    emoji: { type: String, required: true, maxlength: 16 },
  }],
}, { timestamps: true });

communityMessageSchema.index({ community: 1, createdAt: -1, _id: -1 });

module.exports = mongoose.model("CommunityMessage", communityMessageSchema);

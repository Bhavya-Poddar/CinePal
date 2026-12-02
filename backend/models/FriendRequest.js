const mongoose = require("mongoose");

const friendRequestSchema = new mongoose.Schema(
  {
    pairKey: { type: String, required: true, unique: true, index: true },
    requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "accepted", "rejected", "cancelled"], default: "pending", index: true },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FriendRequest", friendRequestSchema);

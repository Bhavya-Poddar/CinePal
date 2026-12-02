const mongoose = require("mongoose");

const communityMembershipSchema = new mongoose.Schema({
  community: { type: mongoose.Schema.Types.ObjectId, ref: "MovieCommunity", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  unreadChatCount: { type: Number, default: 0, min: 0 },
  lastReadAt: { type: Date, default: Date.now },
}, { timestamps: true });

communityMembershipSchema.index({ community: 1, user: 1 }, { unique: true });
communityMembershipSchema.index({ user: 1, updatedAt: -1 });

module.exports = mongoose.model("CommunityMembership", communityMembershipSchema);

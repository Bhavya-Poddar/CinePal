const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["like", "comment", "reply", "follow", "friend_request", "friend_accepted", "message", "community", "match", "mention", "movie_recommendation", "recommendation_liked", "points", "shop_purchase"],
      required: true,
    },
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      default: null,
    },
    read: {
      type: Boolean,
      default: false,
    },
    message: {
      type: String,
      required: true,
    },
    targetUrl: { type: String, default: "", maxlength: 300 },
    entityType: { type: String, default: "", maxlength: 40 },
    entityId: { type: String, default: "", maxlength: 80 },
    dedupeKey: { type: String, default: "", maxlength: 200 },
    groupCount: { type: Number, default: 1, min: 1 },
    dismissedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

notificationSchema.index(
  { recipient: 1, dedupeKey: 1 },
  { unique: true, partialFilterExpression: { dedupeKey: { $type: "string", $gt: "" }, dismissedAt: null } }
);

module.exports = mongoose.model("Notification", notificationSchema);

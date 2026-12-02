const mongoose = require("mongoose");
const Notification = require("../models/Notification");

async function getNotifications(req, res) {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 30, 1), 100);
    const filter = { recipient: req.user._id, dismissedAt: null };
    if (req.query.unread === "true") filter.read = false;
    const types = String(req.query.category || "").split(",").filter((type) => ["like", "comment", "reply", "follow", "friend_request", "friend_accepted", "message", "community", "match", "mention", "movie_recommendation", "recommendation_liked", "points", "shop_purchase"].includes(type));
    if (types.length) filter.type = { $in: types };
    if (req.query.before) {
      const cursor = await Notification.findOne({ _id: req.query.before, recipient: req.user._id }).select("createdAt");
      if (!cursor) return res.status(400).json({ message: "Invalid notification cursor" });
      filter.$or = [
        { createdAt: { $lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, _id: { $lt: cursor._id } },
      ];
    }
    const notifications = await Notification.find(filter)
      .populate("sender", "name username avatar")
      .populate("post", "text movie")
      .sort({ createdAt: -1, _id: -1 }).limit(limit + 1).lean();
    const hasMore = notifications.length > limit;
    const items = notifications.slice(0, limit);
    return res.json({ notifications: items, hasMore, nextBefore: items.at(-1)?._id || null });
  } catch (_error) { return res.status(500).json({ message: "Unable to load notifications" }); }
}

async function getUnreadCount(req, res) {
  try { return res.json({ count: await Notification.countDocuments({ recipient: req.user._id, read: false, dismissedAt: null }) }); }
  catch (_error) { return res.status(500).json({ message: "Unable to load unread count" }); }
}

async function markAllRead(req, res) {
  try {
    await Notification.updateMany({ recipient: req.user._id, read: false, dismissedAt: null }, { $set: { read: true } });
    req.app.get("io")?.to(`user:${req.user._id}`).emit("notification:read-all");
    return res.json({ message: "Notifications marked as read" });
  } catch (_error) { return res.status(500).json({ message: "Unable to update notifications" }); }
}

async function markRead(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid notification id" });
  try {
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { $set: { read: true } }, { returnDocument: "after" });
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    req.app.get("io")?.to(`user:${req.user._id}`).emit("notification:read", { notificationId: String(notification._id) });
    return res.json(notification);
  } catch (_error) { return res.status(500).json({ message: "Unable to update notification" }); }
}

async function dismissNotification(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: "Invalid notification id" });
  try {
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id, dismissedAt: null }, { $set: { dismissedAt: new Date(), read: true } }, { returnDocument: "after" });
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    req.app.get("io")?.to(`user:${req.user._id}`).emit("notification:read", { notificationId: String(notification._id) });
    return res.json({ message: "Notification dismissed" });
  } catch (_error) { return res.status(500).json({ message: "Unable to dismiss notification" }); }
}

module.exports = { getNotifications, getUnreadCount, markAllRead, markRead, dismissNotification };

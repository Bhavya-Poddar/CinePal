const Notification = require("../models/Notification");
const User = require("../models/user");

async function createNotification({ io, recipient, sender, type, message, targetUrl = "", entityType = "", entityId = "", dedupeKey = "", allowSelf = false, idempotent = false }) {
  if (!recipient || !sender || (!allowSelf && String(recipient) === String(sender))) return null;
  const now = new Date();
  let notification;
  if (dedupeKey) {
    const filter = { recipient, dedupeKey, dismissedAt: null };
    const insertFields = { recipient, sender, type, message, targetUrl, entityType, entityId, dedupeKey, groupCount: 1, read: false, createdAt: now, dismissedAt: null };
    const update = idempotent
      ? { $setOnInsert: insertFields }
      : { $set: { sender, type, message, targetUrl, entityType, entityId, read: false, createdAt: now }, $setOnInsert: { recipient, dedupeKey, dismissedAt: null }, $inc: { groupCount: 1 } };
    try {
      notification = await Notification.findOneAndUpdate(filter, update, { upsert: true, returnDocument: "after", setDefaultsOnInsert: idempotent });
    } catch (error) {
      if (error.code !== 11000) throw error;
      notification = idempotent
        ? await Notification.findOne(filter)
        : await Notification.findOneAndUpdate(filter, update, { returnDocument: "after" });
    }
  } else {
    notification = await Notification.create({ recipient, sender, type, message, targetUrl, entityType, entityId });
  }
  const populated = await Notification.findById(notification._id).populate("sender", "name username avatar").lean();
  io?.to(`user:${recipient}`).emit("notification:new", populated);
  return populated;
}

async function notifyMentions({ io, sender, text, targetUrl, entityType, entityId }) {
  const usernames = [...new Set([...String(text || "").matchAll(/(?:^|\s)@([a-z0-9_]{3,24})/gi)].map((match) => match[1].toLowerCase()))].slice(0, 10);
  if (!usernames.length) return [];
  const users = await User.find({ username: { $in: usernames }, _id: { $ne: sender } }).select("_id name").lean();
  return Promise.all(users.map((user) => createNotification({ io, recipient: user._id, sender, type: "mention", message: "mentioned you in a movie conversation", targetUrl, entityType, entityId, dedupeKey: `mention:${entityType}:${entityId}:${user._id}` })));
}

module.exports = { createNotification, notifyMentions };

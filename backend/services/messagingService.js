const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/message");
const { areFriends, getFriendIds, pairKey } = require("./friendship");
const { createNotification } = require("./notifications");

const EMOJI_REACTIONS = new Set(["❤️", "😂", "😍", "👏", "🔥", "🎬"]);
const MAX_MESSAGE_LENGTH = 2000;

function cleanMessage(value) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, MAX_MESSAGE_LENGTH);
}

function validId(value) {
  return mongoose.Types.ObjectId.isValid(value);
}

async function getAccessibleConversation(conversationId, userId) {
  if (!validId(conversationId)) return null;
  const conversation = await Conversation.findOne({ _id: conversationId, participants: userId });
  if (!conversation) return null;
  const otherId = conversation.participants.find((id) => String(id) !== String(userId));
  if (!otherId || !(await areFriends(userId, otherId))) return null;
  return conversation;
}

function publish(io, conversation, event, payload) {
  if (!io || !conversation) return;
  io.to(`conversation:${conversation._id}`).emit(event, payload);
  conversation.participants.forEach((participant) => {
    io.to(`user:${participant}`).emit("conversation:changed", { conversationId: String(conversation._id) });
  });
}

async function sendMessage({ conversation, senderId, content, replyTo, movieData, io }) {
  const safeMovie = movieData && typeof movieData === "object" ? {
    movieId: String(movieData.movieId || "").slice(0, 24),
    title: cleanMessage(movieData.title).slice(0, 180),
    poster: typeof movieData.poster === "string" && /^\/[A-Za-z0-9_./-]*$/.test(movieData.poster) ? movieData.poster : "",
    genre: cleanMessage(movieData.genre).slice(0, 80),
    releaseDate: typeof movieData.releaseDate === "string" ? movieData.releaseDate.slice(0, 20) : "",
  } : null;
  if (movieData && (!/^\d+$/.test(safeMovie.movieId) || !safeMovie.title)) throw Object.assign(new Error("Invalid movie recommendation"), { status: 400 });
  const text = cleanMessage(content) || (safeMovie ? `Recommended ${safeMovie.title}` : "");
  if (!text) throw Object.assign(new Error("Message cannot be empty"), { status: 400 });
  if ((typeof content !== "string" && !safeMovie) || (typeof content === "string" && content.length > MAX_MESSAGE_LENGTH)) {
    throw Object.assign(new Error(`Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer`), { status: 400 });
  }

  let reply = null;
  if (replyTo) {
    if (!validId(replyTo)) throw Object.assign(new Error("Invalid reply target"), { status: 400 });
    reply = await Message.findOne({ _id: replyTo, conversation: conversation._id }).select("_id");
    if (!reply) throw Object.assign(new Error("Reply target not found"), { status: 404 });
  }

  const message = await Message.create({
    conversation: conversation._id,
    senderId,
    content: text,
    type: safeMovie ? "movie_recommendation" : "text",
    movieData: safeMovie || undefined,
    replyTo: reply?._id || null,
    readBy: [senderId],
  });
  const recipientId = conversation.participants.find((id) => String(id) !== String(senderId));
  conversation.latestMessage = { text, sender: senderId, createdAt: message.createdAt };
  const unread = conversation.unreadCounts.find((entry) => String(entry.user) === String(recipientId));
  if (unread) unread.count += 1;
  else conversation.unreadCounts.push({ user: recipientId, count: 1 });
  await conversation.save();

  const populated = await Message.findById(message._id)
    .populate("senderId", "name username avatar")
    .populate({ path: "replyTo", select: "content senderId deletedAt", populate: { path: "senderId", select: "name username avatar" } });
  publish(io, conversation, "message:new", populated);
  await createNotification({ io, recipient: recipientId, sender: senderId, type: "message", message: `${populated.senderId?.name || "A friend"} sent you a message`, targetUrl: `/chat/${conversation._id}`, entityType: "conversation", entityId: String(conversation._id), dedupeKey: `message:${conversation._id}` });
  return populated;
}

async function markRead({ conversation, userId, io }) {
  await Message.updateMany(
    { conversation: conversation._id, senderId: { $ne: userId }, readBy: { $ne: userId } },
    { $addToSet: { readBy: userId } }
  );
  const unread = conversation.unreadCounts.find((entry) => String(entry.user) === String(userId));
  if (unread) unread.count = 0;
  await conversation.save();
  const payload = { conversationId: String(conversation._id), userId: String(userId), readAt: new Date() };
  publish(io, conversation, "message:read", payload);
  return payload;
}

async function createConversation(firstId, secondId) {
  if (!(await areFriends(firstId, secondId))) {
    throw Object.assign(new Error("You can only message accepted friends"), { status: 403 });
  }
  const key = pairKey(firstId, secondId);
  const participants = [String(firstId), String(secondId)].sort();
  return Conversation.findOneAndUpdate(
    { pairKey: key },
    {
      $setOnInsert: {
        pairKey: key,
        participants,
        unreadCounts: participants.map((user) => ({ user, count: 0 })),
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
}

async function getConversations(userId) {
  const friendIds = await getFriendIds(userId);
  const rows = await Conversation.find({ participants: { $all: [userId] }, $and: [{ participants: { $in: friendIds } }] })
    .populate("participants", "name username avatar isOnline lastSeen")
    .populate("latestMessage.sender", "name username")
    .sort({ updatedAt: -1 }).lean();
  return rows.map((conversation) => ({
    ...conversation,
    friend: conversation.participants.find((person) => String(person._id) !== String(userId)),
    unreadCount: conversation.unreadCounts.find((entry) => String(entry.user) === String(userId))?.count || 0,
  }));
}

module.exports = { cleanMessage, validId, getAccessibleConversation, sendMessage, markRead, createConversation, getConversations, publish, EMOJI_REACTIONS };

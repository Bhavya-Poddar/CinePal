const Conversation = require("../models/Conversation");
const Message = require("../models/message");
const {
  validId, getAccessibleConversation, sendMessage, markRead, createConversation, getConversations, publish, EMOJI_REACTIONS,
} = require("../services/messagingService");

async function startConversation(req, res) {
  if (!validId(req.params.userId)) return res.status(400).json({ message: "Invalid user id" });
  if (String(req.params.userId) === String(req.user._id)) return res.status(400).json({ message: "You cannot message yourself" });
  try {
    const conversation = await createConversation(req.user._id, req.params.userId);
    const populated = await Conversation.findById(conversation._id).populate("participants", "name username avatar isOnline lastSeen").lean();
    return res.status(200).json(populated);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.status ? error.message : "Unable to start conversation" });
  }
}

async function listConversations(req, res) {
  try { return res.json(await getConversations(req.user._id)); }
  catch (error) { return res.status(500).json({ message: "Unable to load conversations" }); }
}

async function getMessages(req, res) {
  try {
    const conversation = await getAccessibleConversation(req.params.conversationId, req.user._id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 40, 1), 100);
    const filter = { conversation: conversation._id };
    if (req.query.before) {
      if (!validId(req.query.before)) return res.status(400).json({ message: "Invalid message cursor" });
      const cursor = await Message.findOne({ _id: req.query.before, conversation: conversation._id }).select("createdAt");
      if (!cursor) return res.status(400).json({ message: "Message cursor not found" });
      filter.$or = [{ createdAt: { $lt: cursor.createdAt } }, { createdAt: cursor.createdAt, _id: { $lt: cursor._id } }];
    }
    await markRead({ conversation, userId: req.user._id, io: req.app.get("io") });
    const results = await Message.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit + 1)
      .populate("senderId", "name username avatar")
      .populate({ path: "replyTo", select: "content senderId deletedAt", populate: { path: "senderId", select: "name username avatar" } }).lean();
    const hasMore = results.length > limit;
    const messages = results.slice(0, limit).reverse();
    return res.json({ messages, hasMore, nextBefore: messages[0]?._id || null });
  } catch (error) {
    return res.status(500).json({ message: "Unable to load messages" });
  }
}

async function postMessage(req, res) {
  try {
    const conversation = await getAccessibleConversation(req.params.conversationId, req.user._id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const message = await sendMessage({ conversation, senderId: req.user._id, content: req.body.content, replyTo: req.body.replyTo, movieData: req.body.movieData, io: req.app.get("io") });
    return res.status(201).json(message);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.status ? error.message : "Unable to send message" });
  }
}

async function putMessage(req, res) {
  const { conversationId, messageId } = req.params;
  try {
    const conversation = await getAccessibleConversation(conversationId, req.user._id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const message = await Message.findOne({ _id: messageId, conversation: conversation._id });
    if (!message) return res.status(404).json({ message: "Message not found" });
    if (String(message.senderId) !== String(req.user._id)) return res.status(403).json({ message: "You can only edit your own messages" });
    if (message.deletedAt) return res.status(409).json({ message: "Deleted messages cannot be edited" });
    const { cleanMessage } = require("../services/messagingService");
    const content = cleanMessage(req.body.content);
    if (!content || typeof req.body.content !== "string" || req.body.content.length > 2000) return res.status(400).json({ message: "Message must contain 1 to 2000 characters" });
    message.content = content;
    message.editedAt = new Date();
    await message.save();
    if (String(conversation.latestMessage?.sender) === String(req.user._id) && String(message._id) === String(await Message.findOne({ conversation: conversation._id }).sort({ createdAt: -1, _id: -1 }).then((latest) => latest?._id))) {
      conversation.latestMessage.text = content;
      await conversation.save();
    }
    const populated = await Message.findById(message._id).populate("senderId", "name username avatar").populate("replyTo", "content senderId").lean();
    publish(req.app.get("io"), conversation, "message:updated", populated);
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: "Unable to edit message" });
  }
}

async function deleteMessage(req, res) {
  try {
    const conversation = await getAccessibleConversation(req.params.conversationId, req.user._id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const message = await Message.findOne({ _id: req.params.messageId, conversation: conversation._id });
    if (!message) return res.status(404).json({ message: "Message not found" });
    if (String(message.senderId) !== String(req.user._id)) return res.status(403).json({ message: "You can only delete your own messages" });
    message.content = "Message deleted";
    message.deletedAt = new Date();
    message.reactions = [];
    await message.save();
    const latest = await Message.findOne({ conversation: conversation._id }).sort({ createdAt: -1, _id: -1 }).select("content senderId createdAt deletedAt");
    if (latest) {
      conversation.latestMessage = { text: latest.deletedAt ? "Message deleted" : latest.content, sender: latest.senderId, createdAt: latest.createdAt };
      await conversation.save();
    }
    const populated = await Message.findById(message._id).populate("senderId", "name username avatar").lean();
    publish(req.app.get("io"), conversation, "message:updated", populated);
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: "Unable to delete message" });
  }
}

async function toggleReaction(req, res) {
  try {
    const conversation = await getAccessibleConversation(req.params.conversationId, req.user._id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    const message = await Message.findOne({ _id: req.params.messageId, conversation: conversation._id, deletedAt: null });
    if (!message) return res.status(404).json({ message: "Message not found" });
    const emoji = String(req.body.emoji || "");
    if (!EMOJI_REACTIONS.has(emoji)) return res.status(400).json({ message: "Unsupported reaction" });
    const index = message.reactions.findIndex((reaction) => String(reaction.user) === String(req.user._id));
    if (index >= 0 && message.reactions[index].emoji === emoji) message.reactions.splice(index, 1);
    else if (index >= 0) message.reactions[index].emoji = emoji;
    else message.reactions.push({ user: req.user._id, emoji });
    await message.save();
    const populated = await Message.findById(message._id).populate("senderId", "name username avatar").populate("reactions.user", "name username").lean();
    publish(req.app.get("io"), conversation, "message:updated", populated);
    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: "Unable to update reaction" });
  }
}

async function readMessages(req, res) {
  try {
    const conversation = await getAccessibleConversation(req.params.conversationId, req.user._id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    return res.json(await markRead({ conversation, userId: req.user._id, io: req.app.get("io") }));
  } catch (error) {
    return res.status(500).json({ message: "Unable to update read status" });
  }
}

module.exports = { startConversation, listConversations, getMessages, postMessage, putMessage, deleteMessage, toggleReaction, readMessages };

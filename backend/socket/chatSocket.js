const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { getFriendIds } = require("../services/friendship");
const { getAccessibleConversation, sendMessage, markRead } = require("../services/messagingService");
const CommunityMessage = require("../models/CommunityMessage");
const CommunityMembership = require("../models/CommunityMembership");
const communityController = require("../controller/communityController");
const { cleanMessage, validId } = require("../services/messagingService");
const { notifyMentions } = require("../services/notifications");

const activeSockets = new Map();
const typingTimers = new Map();

function emitPresence(io, userId, isOnline, lastSeen = null) {
  const payload = { userId: String(userId), isOnline, lastSeen };
  io.to(`user:${userId}`).emit("presence:update", payload);
  getFriendIds(userId).then((friendIds) => {
    friendIds.forEach((friendId) => io.to(`user:${friendId}`).emit("presence:update", payload));
  }).catch(() => {});
}

function initializeChatSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.split(" ")[1];
      if (!token) return next(new Error("Authentication required"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select("_id");
      if (!user) return next(new Error("User not found"));
      socket.userId = String(user._id);
      return next();
    } catch (error) {
      return next(new Error("Invalid authentication token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.userId;
    const sockets = activeSockets.get(userId) || new Set();
    sockets.add(socket.id);
    activeSockets.set(userId, sockets);
    socket.join(`user:${userId}`);
    if (sockets.size === 1) {
      await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: null }).catch(() => {});
      emitPresence(io, userId, true);
    }
    socket.on("disconnecting", () => {
      socket.data.movieCommunityRooms = [...socket.rooms]
        .filter((room) => room.startsWith("movie-community:"))
        .map((room) => ({ room, movieId: socket.data.communityMovieIds?.[room] }));
    });

    socket.on("conversation:join", async ({ conversationId } = {}, acknowledge = () => {}) => {
      try {
        const conversation = await getAccessibleConversation(conversationId, userId);
        if (!conversation) return acknowledge({ error: "Conversation not found" });
        socket.join(`conversation:${conversationId}`);
        return acknowledge({ ok: true });
      } catch (error) { return acknowledge({ error: "Unable to join conversation" }); }
    });

    socket.on("conversation:leave", ({ conversationId } = {}) => {
      if (conversationId) socket.leave(`conversation:${conversationId}`);
    });

    socket.on("message:send", async (payload = {}, acknowledge = () => {}) => {
      try {
        const conversation = await getAccessibleConversation(payload.conversationId, userId);
        if (!conversation) return acknowledge({ error: "Conversation not found" });
        const message = await sendMessage({ conversation, senderId: userId, content: payload.content, replyTo: payload.replyTo, movieData: payload.movieData, io });
        return acknowledge({ message });
      } catch (error) {
        return acknowledge({ error: error.status ? error.message : "Unable to send message" });
      }
    });

    socket.on("message:read", async ({ conversationId } = {}, acknowledge = () => {}) => {
      try {
        const conversation = await getAccessibleConversation(conversationId, userId);
        if (!conversation) return acknowledge({ error: "Conversation not found" });
        return acknowledge({ ok: true, read: await markRead({ conversation, userId, io }) });
      } catch (error) { return acknowledge({ error: "Unable to update read status" }); }
    });

    socket.on("typing:start", async ({ conversationId } = {}) => {
      const conversation = await getAccessibleConversation(conversationId, userId).catch(() => null);
      if (!conversation) return;
      const key = `${socket.id}:${conversationId}`;
      clearTimeout(typingTimers.get(key));
      socket.to(`conversation:${conversationId}`).emit("typing:update", { conversationId, userId, isTyping: true });
      typingTimers.set(key, setTimeout(() => {
        socket.to(`conversation:${conversationId}`).emit("typing:update", { conversationId, userId, isTyping: false });
        typingTimers.delete(key);
      }, 1800));
    });

    socket.on("typing:stop", async ({ conversationId } = {}) => {
      const conversation = await getAccessibleConversation(conversationId, userId).catch(() => null);
      if (!conversation) return;
      clearTimeout(typingTimers.get(`${socket.id}:${conversationId}`));
      typingTimers.delete(`${socket.id}:${conversationId}`);
      socket.to(`conversation:${conversationId}`).emit("typing:update", { conversationId, userId, isTyping: false });
    });

    socket.on("community:join", async ({ movieId } = {}, acknowledge = () => {}) => {
      try {
        const community = await communityController.findCommunity(movieId);
        if (!community || !(await communityController.requireMember(movieId, userId))) return acknowledge({ error: "Join this movie community to enter its chat" });
        const room = `movie-community:${community._id}`;
        socket.join(room);
        socket.data.communityMovieIds = { ...(socket.data.communityMovieIds || {}), [room]: community.tmdbId };
        io.to(room).emit("community:online-count", { movieId: Number(movieId), count: communityController.getOnlineMemberCount(io, community._id) });
        return acknowledge({ ok: true, communityId: String(community._id), onlineCount: communityController.getOnlineMemberCount(io, community._id) });
      } catch (error) { return acknowledge({ error: "Unable to join movie chat" }); }
    });

    socket.on("community:leave", async ({ movieId } = {}) => {
      const community = await communityController.findCommunity(movieId).catch(() => null);
      if (!community) return;
      const room = `movie-community:${community._id}`;
      socket.leave(room);
      if (socket.data.communityMovieIds) delete socket.data.communityMovieIds[room];
      io.to(room).emit("community:online-count", { movieId: community.tmdbId, count: communityController.getOnlineMemberCount(io, community._id) });
    });

    socket.on("community:message:send", async (payload = {}, acknowledge = () => {}) => {
      try {
        const community = await communityController.requireMember(payload.movieId, userId);
        if (!community) return acknowledge({ error: "Join this community before chatting" });
        const raw = payload.content;
        const content = cleanMessage(raw);
        if (!content || typeof raw !== "string" || raw.length > 2000) return acknowledge({ error: "Message must contain 1 to 2000 characters" });
        if (payload.isSpoiler !== undefined && typeof payload.isSpoiler !== "boolean") return acknowledge({ error: "isSpoiler must be a boolean" });
        const message = await CommunityMessage.create({ community: community._id, sender: userId, content, isSpoiler: payload.isSpoiler === true });
        community.lastActivityAt = new Date();
        await Promise.all([
          community.save(),
          CommunityMembership.updateMany({ community: community._id, user: { $ne: userId } }, { $inc: { unreadChatCount: 1 } }),
        ]);
        const populated = await CommunityMessage.findById(message._id).populate("sender", "name username avatar").lean();
        await notifyMentions({ io, sender: userId, text: content, targetUrl: `/community/${community.tmdbId}`, entityType: "community-message", entityId: String(message._id) });
        io.to(`movie-community:${community._id}`).emit("community:message:new", populated);
        io.to(`movie-community:${community._id}`).emit("community:online-count", { movieId: community.tmdbId, count: communityController.getOnlineMemberCount(io, community._id) });
        return acknowledge({ message: populated });
      } catch (error) { return acknowledge({ error: "Unable to send community message" }); }
    });

    socket.on("community:message:read", async ({ movieId } = {}, acknowledge = () => {}) => {
      const community = await communityController.requireMember(movieId, userId).catch(() => null);
      if (!community) return acknowledge({ error: "Community membership required" });
      await CommunityMembership.updateOne({ community: community._id, user: userId }, { unreadChatCount: 0, lastReadAt: new Date() }).catch(() => {});
      io.to(`movie-community:${community._id}`).emit("community:chat:read", { movieId: community.tmdbId, userId });
      return acknowledge({ ok: true });
    });

    socket.on("community:typing:start", async ({ movieId } = {}) => {
      const community = await communityController.requireMember(movieId, userId).catch(() => null);
      if (!community) return;
      const key = `${socket.id}:movie:${community._id}`;
      clearTimeout(typingTimers.get(key));
      socket.to(`movie-community:${community._id}`).emit("community:typing:update", { movieId: community.tmdbId, userId, isTyping: true });
      typingTimers.set(key, setTimeout(() => {
        socket.to(`movie-community:${community._id}`).emit("community:typing:update", { movieId: community.tmdbId, userId, isTyping: false });
        typingTimers.delete(key);
      }, 1800));
    });

    socket.on("community:typing:stop", async ({ movieId } = {}) => {
      const community = await communityController.findCommunity(movieId).catch(() => null);
      if (community) {
        const key = `${socket.id}:movie:${community._id}`;
        clearTimeout(typingTimers.get(key)); typingTimers.delete(key);
        socket.to(`movie-community:${community._id}`).emit("community:typing:update", { movieId: community.tmdbId, userId, isTyping: false });
      }
    });

    socket.on("community:message:reaction", async ({ movieId, messageId, emoji } = {}, acknowledge = () => {}) => {
      try {
        const community = await communityController.requireMember(movieId, userId);
        if (!community) return acknowledge({ error: "Community membership required" });
        const allowed = new Set(["❤️", "😂", "😍", "👏", "🔥", "🎬"]);
        if (!allowed.has(emoji) || !validId(messageId)) return acknowledge({ error: "Invalid message reaction" });
        const message = await CommunityMessage.findOne({ _id: messageId, community: community._id, deletedAt: null });
        if (!message) return acknowledge({ error: "Chat message not found" });
        const index = message.reactions.findIndex((reaction) => String(reaction.user) === userId);
        if (index >= 0 && message.reactions[index].emoji === emoji) message.reactions.splice(index, 1);
        else if (index >= 0) message.reactions[index].emoji = emoji;
        else message.reactions.push({ user: userId, emoji });
        await message.save();
        const populated = await CommunityMessage.findById(message._id).populate("sender", "name username avatar").populate("reactions.user", "name username").lean();
        io.to(`movie-community:${community._id}`).emit("community:message:updated", populated);
        return acknowledge({ message: populated });
      } catch (error) { return acknowledge({ error: "Unable to react to message" }); }
    });

    socket.on("disconnect", async () => {
      for (const [key, timer] of typingTimers.entries()) {
        if (key.startsWith(`${socket.id}:`)) { clearTimeout(timer); typingTimers.delete(key); }
      }
      const current = activeSockets.get(userId);
      if (!current) return;
      current.delete(socket.id);
      const isLastSocket = current.size === 0;
      if (isLastSocket) {
        activeSockets.delete(userId);
        const lastSeen = new Date();
        await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen }).catch(() => {});
        emitPresence(io, userId, false, lastSeen);
      }
      setTimeout(() => {
        (socket.data.movieCommunityRooms || []).forEach(({ room, movieId }) => {
          const communityId = room.slice("movie-community:".length);
          io.to(room).emit("community:online-count", { movieId, count: communityController.getOnlineMemberCount(io, communityId) });
        });
      }, 0);
    });
  });
}

module.exports = initializeChatSocket;

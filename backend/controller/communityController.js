const mongoose = require("mongoose");
const MovieCommunity = require("../models/MovieCommunity");
const CommunityMembership = require("../models/CommunityMembership");
const CommunityMessage = require("../models/CommunityMessage");
const Post = require("../models/post");
const { cleanMessage, validId } = require("../services/messagingService");
const { createNotification, notifyMentions } = require("../services/notifications");

const PAGE_SIZE = 20;
const MEMBER_FIELDS = "name username avatar isOnline lastSeen";
const POST_TYPES = new Set(["discussion", "question", "theory", "review", "scene"]);
const COMMUNITY_REACTIONS = new Set(["❤️", "😂", "😍", "👏", "🔥", "🎬"]);

function responseError(res, error, fallback) {
  return res.status(error.status || 500).json({ message: error.status ? error.message : fallback });
}

async function findCommunity(movieId) {
  const tmdbId = Number(movieId);
  if (!Number.isSafeInteger(tmdbId) || tmdbId < 1) return null;
  return MovieCommunity.findOne({ tmdbId });
}

async function requireMember(movieId, userId) {
  const community = await findCommunity(movieId);
  if (!community) return null;
  const membership = await CommunityMembership.findOne({ community: community._id, user: userId });
  return membership ? community : null;
}

function getOnlineMemberCount(io, communityId) {
  const room = io?.sockets?.adapter?.rooms?.get(`movie-community:${communityId}`);
  if (!room) return 0;
  const users = new Set();
  room.forEach((socketId) => {
    const socket = io.sockets.sockets.get(socketId);
    if (socket?.userId) users.add(String(socket.userId));
  });
  return users.size;
}

async function attachStats(community, userId, io) {
  const [memberCount, membership, discussionCount] = await Promise.all([
    CommunityMembership.countDocuments({ community: community._id }),
    userId ? CommunityMembership.findOne({ community: community._id, user: userId }).select("unreadChatCount") : null,
    Post.countDocuments({ community: community._id }),
  ]);
  const row = community.toObject ? community.toObject() : community;
  return { ...row, memberCount, discussionCount, isMember: Boolean(membership), unreadChatCount: membership?.unreadChatCount || 0, onlineCount: getOnlineMemberCount(io, community._id) };
}

async function ensureCommunity(req, res) {
  const body = req.body || {};
  const tmdbId = Number(body.tmdbId);
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 180) : "";
  if (!Number.isSafeInteger(tmdbId) || tmdbId < 1 || !title) return res.status(400).json({ message: "A valid TMDB movie id and title are required" });
  const safePath = (value) => typeof value === "string" && /^\/[A-Za-z0-9_./-]*$/.test(value) ? value : "";
  const overview = typeof body.overview === "string" ? body.overview.trim().slice(0, 5000) : "";
  const voteAverage = Number(body.voteAverage);
  const genreIds = Array.isArray(body.genreIds) ? body.genreIds.map(Number).filter((id) => Number.isSafeInteger(id) && id > 0).slice(0, 30) : [];
  const metadata = {
    title, posterPath: safePath(body.posterPath), backdropPath: safePath(body.backdropPath),
    releaseDate: typeof body.releaseDate === "string" ? body.releaseDate.slice(0, 20) : "",
    overview, voteAverage: Number.isFinite(voteAverage) ? Math.min(10, Math.max(0, voteAverage)) : 0, genreIds,
  };
  try {
    let community = await MovieCommunity.findOneAndUpdate({ tmdbId }, { $set: metadata, $setOnInsert: { tmdbId } }, { returnDocument: "after", upsert: true, runValidators: true });
    community = await attachStats(community, req.user._id, req.app.get("io"));
    return res.json(community);
  } catch (error) {
    if (error.code === 11000) {
      const community = await MovieCommunity.findOne({ tmdbId });
      return res.json(await attachStats(community, req.user._id, req.app.get("io")));
    }
    return responseError(res, error, "Unable to open this movie community");
  }
}

async function discoverCommunities(req, res) {
  try {
    const queryIds = String(req.query.movieIds || "").split(",").filter(Boolean).slice(0, 40).map(Number).filter((id) => Number.isSafeInteger(id) && id > 0);
    if (queryIds.length) {
      const communities = await MovieCommunity.find({ tmdbId: { $in: queryIds } }).lean();
      const byId = new Map(communities.map((community) => [community.tmdbId, community]));
      const enriched = await Promise.all(queryIds.map(async (tmdbId) => {
        const community = byId.get(tmdbId);
        if (!community) return { tmdbId, exists: false, memberCount: 0, isMember: false, unreadChatCount: 0 };
        const result = await attachStats(community, req.user._id, req.app.get("io"));
        return { ...result, exists: true };
      }));
      return res.json(enriched);
    }
    if (req.query.scope === "joined") {
      const memberships = await CommunityMembership.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(100).populate("community").lean();
      const items = await Promise.all(memberships.filter((entry) => entry.community).map(async (entry) => ({ ...await attachStats(entry.community, req.user._id, req.app.get("io")), unreadChatCount: entry.unreadChatCount })));
      return res.json(items);
    }
    const communities = await MovieCommunity.find().sort({ lastActivityAt: -1 }).limit(100).lean();
    const items = await Promise.all(communities.map((community) => attachStats(community, req.user._id, req.app.get("io"))));
    if (req.query.scope === "popular") items.sort((a, b) => b.memberCount - a.memberCount || new Date(b.lastActivityAt) - new Date(a.lastActivityAt));
    return res.json(items.slice(0, 40));
  } catch (error) { return responseError(res, error, "Unable to discover communities"); }
}

async function getCommunity(req, res) {
  try {
    const community = await findCommunity(req.params.movieId);
    if (!community) return res.status(404).json({ message: "Community not found" });
    return res.json(await attachStats(community, req.user?._id, req.app.get("io")));
  } catch (error) { return responseError(res, error, "Unable to load community"); }
}

async function joinCommunity(req, res) {
  try {
    const community = await findCommunity(req.params.movieId);
    if (!community) return res.status(404).json({ message: "Community not found" });
    await CommunityMembership.updateOne({ community: community._id, user: req.user._id }, { $setOnInsert: { community: community._id, user: req.user._id, lastReadAt: new Date() } }, { upsert: true, runValidators: true });
    return res.json(await attachStats(community, req.user._id, req.app.get("io")));
  } catch (error) {
    if (error.code === 11000) {
      const community = await findCommunity(req.params.movieId);
      if (community) return res.json(await attachStats(community, req.user._id, req.app.get("io")));
    }
    return responseError(res, error, "Unable to join community");
  }
}

async function leaveCommunity(req, res) {
  try {
    const community = await findCommunity(req.params.movieId);
    if (!community) return res.status(404).json({ message: "Community not found" });
    const result = await CommunityMembership.deleteOne({ community: community._id, user: req.user._id });
    if (!result.deletedCount) return res.status(404).json({ message: "You have not joined this community" });
    const io = req.app.get("io");
    if (io) {
      const sockets = await io.in(`user:${req.user._id}`).fetchSockets();
      sockets.forEach((socket) => socket.leave(`movie-community:${community._id}`));
      io.to(`movie-community:${community._id}`).emit("community:member-left", { userId: String(req.user._id) });
    }
    return res.json({ message: "You left the community" });
  } catch (error) { return responseError(res, error, "Unable to leave community"); }
}

async function listPosts(req, res) {
  try {
    const community = await findCommunity(req.params.movieId);
    if (!community) return res.status(404).json({ message: "Community not found" });
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || PAGE_SIZE, 1), 50);
    let posts = await Post.find({ community: community._id }).populate("user", MEMBER_FIELDS).populate("comments.user", MEMBER_FIELDS).lean();
    const sort = req.query.sort;
    if (sort === "top") posts.sort((a, b) => b.likes.length - a.likes.length || new Date(b.createdAt) - new Date(a.createdAt));
    else if (sort === "trending") posts.sort((a, b) => (b.likes.length * 3 + b.comments.length * 2) / (1 + (Date.now() - new Date(b.createdAt)) / 3600000) - (a.likes.length * 3 + a.comments.length * 2) / (1 + (Date.now() - new Date(a.createdAt)) / 3600000));
    else posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    let start = 0;
    if (req.query.before) {
      start = posts.findIndex((post) => String(post._id) === String(req.query.before)) + 1;
      if (!start) return res.status(400).json({ message: "Invalid post cursor" });
    }
    const page = posts.slice(start, start + limit + 1);
    const hasMore = page.length > limit;
    const selected = page.slice(0, limit);
    return res.json({ posts: selected, hasMore, nextBefore: selected.at(-1)?._id || null, isMember: Boolean(await CommunityMembership.exists({ community: community._id, user: req.user._id })) });
  } catch (error) { return responseError(res, error, "Unable to load community discussions"); }
}

async function createPost(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community before posting" });
    const text = cleanMessage(req.body.text);
    if (!text || typeof req.body.text !== "string" || req.body.text.length > 5000) return res.status(400).json({ message: "Post text must contain 1 to 5000 characters" });
    if (req.body.postType && !POST_TYPES.has(req.body.postType)) return res.status(400).json({ message: "Unsupported discussion type" });
    if (req.body.isSpoiler !== undefined && typeof req.body.isSpoiler !== "boolean") return res.status(400).json({ message: "isSpoiler must be a boolean" });
    const postType = POST_TYPES.has(req.body.postType) ? req.body.postType : "discussion";
    const rating = req.body.rating == null ? null : Number(req.body.rating);
    if (rating != null && (!Number.isFinite(rating) || rating < 1 || rating > 10)) return res.status(400).json({ message: "Rating must be between 1 and 10" });
    const post = await Post.create({ user: req.user._id, community: community._id, text, postType, isSpoiler: req.body.isSpoiler === true, rating, movie: { id: String(community.tmdbId), title: community.title, poster: community.posterPath, releaseDate: community.releaseDate } });
    community.lastActivityAt = new Date(); await community.save();
    await notifyMentions({ io: req.app.get("io"), sender: req.user._id, text, targetUrl: `/community/${community.tmdbId}`, entityType: "post", entityId: String(post._id) });
    return res.status(201).json(await post.populate("user", MEMBER_FIELDS));
  } catch (error) { return responseError(res, error, "Unable to create discussion"); }
}

async function editPost(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to edit discussions" });
    const post = await Post.findOne({ _id: req.params.postId, community: community._id });
    if (!post) return res.status(404).json({ message: "Discussion not found" });
    if (String(post.user) !== String(req.user._id)) return res.status(403).json({ message: "You can only edit your own discussion" });
    if (req.body.text !== undefined) {
      const text = cleanMessage(req.body.text);
      if (!text || req.body.text.length > 5000) return res.status(400).json({ message: "Post text must contain 1 to 5000 characters" });
      post.text = text;
    }
    if (req.body.isSpoiler !== undefined) {
      if (typeof req.body.isSpoiler !== "boolean") return res.status(400).json({ message: "isSpoiler must be a boolean" });
      post.isSpoiler = req.body.isSpoiler;
    }
    if (req.body.postType !== undefined) post.postType = POST_TYPES.has(req.body.postType) ? req.body.postType : post.postType;
    await post.save();
    return res.json(await post.populate("user", MEMBER_FIELDS));
  } catch (error) { return responseError(res, error, "Unable to edit discussion"); }
}

async function deletePost(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to manage discussions" });
    const post = await Post.findOne({ _id: req.params.postId, community: community._id });
    if (!post) return res.status(404).json({ message: "Discussion not found" });
    if (String(post.user) !== String(req.user._id)) return res.status(403).json({ message: "You can only delete your own discussion" });
    await post.deleteOne();
    return res.json({ message: "Discussion deleted" });
  } catch (error) { return responseError(res, error, "Unable to delete discussion"); }
}

async function togglePostLike(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to react to discussions" });
    const post = await Post.findOne({ _id: req.params.postId, community: community._id });
    if (!post) return res.status(404).json({ message: "Discussion not found" });
    const current = post.likes.some((id) => String(id) === String(req.user._id));
    if (current) post.likes = post.likes.filter((id) => String(id) !== String(req.user._id));
    else post.likes.push(req.user._id);
    await post.save();
    if (!current && String(post.user) !== String(req.user._id)) await createNotification({ io: req.app.get("io"), recipient: post.user, sender: req.user._id, type: "like", message: `${req.user.name} liked your movie discussion`, targetUrl: `/community/${community.tmdbId}`, entityType: "post", entityId: String(post._id), dedupeKey: `community-like:${post._id}:${req.user._id}` });
    return res.json({ likes: post.likes, liked: !current });
  } catch (error) { return responseError(res, error, "Unable to update reaction"); }
}

async function addComment(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to comment" });
    const post = await Post.findOne({ _id: req.params.postId, community: community._id });
    if (!post) return res.status(404).json({ message: "Discussion not found" });
    const text = cleanMessage(req.body.text);
    if (!text || typeof req.body.text !== "string" || req.body.text.length > 2000) return res.status(400).json({ message: "Comment must contain 1 to 2000 characters" });
    let parentComment = null;
    if (req.body.parentComment) {
      if (!validId(req.body.parentComment)) return res.status(400).json({ message: "Invalid reply target" });
      const parent = post.comments.id(req.body.parentComment);
      if (!parent || parent.parentComment) return res.status(400).json({ message: "Replies can only target a top-level comment" });
      parentComment = parent._id;
    }
    if (req.body.isSpoiler !== undefined && typeof req.body.isSpoiler !== "boolean") return res.status(400).json({ message: "isSpoiler must be a boolean" });
    post.comments.push({ user: req.user._id, text, parentComment, isSpoiler: req.body.isSpoiler === true });
    await post.save(); community.lastActivityAt = new Date(); await community.save();
    const saved = post.comments[post.comments.length - 1];
    await notifyMentions({ io: req.app.get("io"), sender: req.user._id, text, targetUrl: `/community/${community.tmdbId}`, entityType: "comment", entityId: String(saved._id) });
    const target = parentComment ? post.comments.id(parentComment)?.user : post.user;
    if (target && String(target) !== String(req.user._id)) await createNotification({ io: req.app.get("io"), recipient: target, sender: req.user._id, type: parentComment ? "reply" : "comment", message: `${req.user.name} ${parentComment ? "replied to your comment" : "commented on your movie discussion"}`, targetUrl: `/community/${community.tmdbId}`, entityType: "post", entityId: String(post._id), dedupeKey: `community-comment:${saved._id}` });
    await saved.populate("user", MEMBER_FIELDS);
    return res.status(201).json(saved);
  } catch (error) { return responseError(res, error, "Unable to add comment"); }
}

async function editComment(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to edit comments" });
    const post = await Post.findOne({ _id: req.params.postId, community: community._id });
    const comment = post?.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    if (String(comment.user) !== String(req.user._id)) return res.status(403).json({ message: "You can only edit your own comment" });
    const text = cleanMessage(req.body.text);
    if (!text || typeof req.body.text !== "string" || req.body.text.length > 2000) return res.status(400).json({ message: "Comment must contain 1 to 2000 characters" });
    comment.text = text;
    if (req.body.isSpoiler !== undefined) {
      if (typeof req.body.isSpoiler !== "boolean") return res.status(400).json({ message: "isSpoiler must be a boolean" });
      comment.isSpoiler = req.body.isSpoiler;
    }
    await post.save(); await comment.populate("user", MEMBER_FIELDS);
    return res.json(comment);
  } catch (error) { return responseError(res, error, "Unable to edit comment"); }
}

async function deleteComment(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to manage comments" });
    const post = await Post.findOne({ _id: req.params.postId, community: community._id });
    const comment = post?.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    if (String(comment.user) !== String(req.user._id)) return res.status(403).json({ message: "You can only delete your own comment" });
    const removed = new Set([String(comment._id)]);
    post.comments.forEach((entry) => { if (String(entry.parentComment) === String(comment._id)) removed.add(String(entry._id)); });
    post.comments = post.comments.filter((entry) => !removed.has(String(entry._id)));
    await post.save();
    return res.json({ message: "Comment deleted" });
  } catch (error) { return responseError(res, error, "Unable to delete comment"); }
}

async function toggleCommentLike(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to react to comments" });
    const post = await Post.findOne({ _id: req.params.postId, community: community._id });
    const comment = post?.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    const current = comment.likes.some((id) => String(id) === String(req.user._id));
    if (current) comment.likes = comment.likes.filter((id) => String(id) !== String(req.user._id));
    else comment.likes.push(req.user._id);
    await post.save();
    return res.json({ likes: comment.likes, liked: !current });
  } catch (error) { return responseError(res, error, "Unable to update comment reaction"); }
}

async function getChatHistory(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to enter its chat" });
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 40, 1), 100);
    const filter = { community: community._id };
    if (req.query.before) {
      if (!validId(req.query.before)) return res.status(400).json({ message: "Invalid message cursor" });
      const cursor = await CommunityMessage.findOne({ _id: req.query.before, community: community._id }).select("createdAt");
      if (!cursor) return res.status(400).json({ message: "Message cursor not found" });
      filter.$or = [{ createdAt: { $lt: cursor.createdAt } }, { createdAt: cursor.createdAt, _id: { $lt: cursor._id } }];
    }
    const items = await CommunityMessage.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit + 1).populate("sender", MEMBER_FIELDS).lean();
    const hasMore = items.length > limit;
    const messages = items.slice(0, limit).reverse();
    const membership = await CommunityMembership.findOneAndUpdate({ community: community._id, user: req.user._id }, { unreadChatCount: 0, lastReadAt: new Date() }, { returnDocument: "after" });
    req.app.get("io")?.to(`movie-community:${community._id}`).emit("community:chat:read", { userId: String(req.user._id), movieId: community.tmdbId });
    return res.json({ messages, hasMore, nextBefore: messages[0]?._id || null, unreadChatCount: membership?.unreadChatCount || 0 });
  } catch (error) { return responseError(res, error, "Unable to load movie chat"); }
}

async function communityChatReaction(req, res) {
  try {
    const community = await requireMember(req.params.movieId, req.user._id);
    if (!community) return res.status(403).json({ message: "Join this community to react in chat" });
    const message = await CommunityMessage.findOne({ _id: req.params.messageId, community: community._id, deletedAt: null });
    if (!message) return res.status(404).json({ message: "Chat message not found" });
    const emoji = String(req.body.emoji || "");
    if (!COMMUNITY_REACTIONS.has(emoji)) return res.status(400).json({ message: "Unsupported reaction" });
    const index = message.reactions.findIndex((reaction) => String(reaction.user) === String(req.user._id));
    if (index >= 0 && message.reactions[index].emoji === emoji) message.reactions.splice(index, 1);
    else if (index >= 0) message.reactions[index].emoji = emoji;
    else message.reactions.push({ user: req.user._id, emoji });
    await message.save();
    const populated = await CommunityMessage.findById(message._id).populate("sender", MEMBER_FIELDS).populate("reactions.user", "name username").lean();
    req.app.get("io")?.to(`movie-community:${community._id}`).emit("community:message:updated", populated);
    return res.json(populated);
  } catch (error) { return responseError(res, error, "Unable to update chat reaction"); }
}

module.exports = {
  ensureCommunity, discoverCommunities, getCommunity, joinCommunity, leaveCommunity,
  listPosts, createPost, editPost, deletePost, togglePostLike, addComment, editComment, deleteComment, toggleCommentLike,
  getChatHistory, communityChatReaction, findCommunity, requireMember, getOnlineMemberCount,
};

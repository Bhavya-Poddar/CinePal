const mongoose = require("mongoose");
const User = require("../models/user");
const FriendRequest = require("../models/FriendRequest");
const { getFriendIds, pairKey } = require("../services/friendship");
const { createNotification } = require("../services/notifications");

const publicFields = "name username avatar isOnline lastSeen";
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

function notify(io, userId, event, data) {
  io?.to(`user:${userId}`).emit(event, data);
}

async function searchUsers(req, res) {
  try {
    const query = String(req.query.q || "").trim().slice(0, 60);
    if (query.length < 2) return res.json([]);
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [{ name: { $regex: escaped, $options: "i" } }, { username: { $regex: escaped, $options: "i" } }],
    }).select(publicFields).sort({ isOnline: -1, name: 1 }).limit(20).lean();
    const friendIds = new Set((await getFriendIds(req.user._id)).map(String));
    const pending = await FriendRequest.find({
      status: "pending",
      $or: [{ requester: req.user._id }, { recipient: req.user._id }],
    }).select("requester recipient").lean();
    const candidateIds = users.map((user) => user._id);
    const relatedAccepted = candidateIds.length ? await FriendRequest.find({
      status: "accepted",
      $or: [{ requester: { $in: [...candidateIds, req.user._id] } }, { recipient: { $in: [...candidateIds, req.user._id] } }],
    }).select("requester recipient").lean() : [];
    const mine = new Set();
    const perCandidate = new Map(candidateIds.map((id) => [String(id), new Set()]));
    relatedAccepted.forEach((request) => {
      const a = String(request.requester), b = String(request.recipient);
      if (a === String(req.user._id)) mine.add(b);
      if (b === String(req.user._id)) mine.add(a);
      if (perCandidate.has(a)) perCandidate.get(a).add(b);
      if (perCandidate.has(b)) perCandidate.get(b).add(a);
    });
    const requestByUser = new Map();
    pending.forEach((request) => {
      const other = String(request.requester) === String(req.user._id) ? request.recipient : request.requester;
      requestByUser.set(String(other), String(request.requester) === String(req.user._id) ? "outgoing" : "incoming");
    });
    return res.json(users.map((user) => ({
      ...user,
      friendship: friendIds.has(String(user._id)) ? "friends" : requestByUser.get(String(user._id)) || "none",
      mutualFriendsCount: [...(perCandidate.get(String(user._id)) || [])].filter((id) => mine.has(id)).length,
    })));
  } catch (error) {
    return res.status(500).json({ message: "Unable to search users" });
  }
}

async function getRequests(req, res) {
  try {
    const direction = req.query.direction === "outgoing" ? "outgoing" : "incoming";
    const filter = direction === "outgoing" ? { requester: req.user._id } : { recipient: req.user._id };
    const requests = await FriendRequest.find({ ...filter, status: "pending" })
      .populate(direction === "outgoing" ? "recipient" : "requester", publicFields)
      .sort({ createdAt: -1 }).lean();
    return res.json(requests);
  } catch (error) {
    return res.status(500).json({ message: "Unable to load friend requests" });
  }
}

async function sendRequest(req, res) {
  const requesterId = String(req.user._id);
  const recipientId = String(req.params.userId);
  if (!validId(recipientId)) return res.status(400).json({ message: "Invalid user id" });
  if (requesterId === recipientId) return res.status(400).json({ message: "You cannot add yourself" });
  try {
    const recipient = await User.findById(recipientId).select("_id");
    if (!recipient) return res.status(404).json({ message: "User not found" });
    const key = pairKey(requesterId, recipientId);
    const existing = await FriendRequest.findOne({ pairKey: key });
    if (existing?.status === "accepted") return res.status(409).json({ message: "You are already friends" });
    if (existing?.status === "pending") {
      return res.status(409).json({ message: String(existing.requester) === requesterId ? "Request already sent" : "This person has already sent you a request" });
    }
    const request = existing || new FriendRequest({ pairKey: key });
    request.requester = requesterId;
    request.recipient = recipientId;
    request.status = "pending";
    request.respondedAt = null;
    await request.save();
    const populated = await request.populate("requester recipient", publicFields);
    const io = req.app.get("io");
    notify(io, recipientId, "friend:request", { request: populated });
    await createNotification({ io, recipient: recipientId, sender: requesterId, type: "friend_request", message: `${req.user.name} sent you a friend request`, targetUrl: "/friends", entityType: "friend_request", entityId: String(request._id), dedupeKey: `friend_request:${request._id}` });
    return res.status(201).json(populated);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A request already exists" });
    return res.status(500).json({ message: "Unable to send friend request" });
  }
}

async function respondToRequest(req, res) {
  if (!validId(req.params.requestId)) return res.status(400).json({ message: "Invalid request id" });
  const action = req.params.action;
  try {
    const request = await FriendRequest.findOne({ _id: req.params.requestId, recipient: req.user._id, status: "pending" });
    if (!request) return res.status(404).json({ message: "Pending incoming request not found" });
    request.status = action === "accept" ? "accepted" : "rejected";
    request.respondedAt = new Date();
    await request.save();
    const requester = String(request.requester);
    notify(req.app.get("io"), requester, action === "accept" ? "friend:accepted" : "friend:rejected", { requestId: request._id, userId: String(req.user._id) });
    if (action === "accept") await createNotification({ io: req.app.get("io"), recipient: requester, sender: req.user._id, type: "friend_accepted", message: `${req.user.name} accepted your friend request`, targetUrl: `/profile/${req.user._id}`, entityType: "user", entityId: String(req.user._id), dedupeKey: `friend_accepted:${request._id}` });
    return res.json({ message: action === "accept" ? "Friend request accepted" : "Friend request declined", request });
  } catch (error) {
    return res.status(500).json({ message: "Unable to respond to friend request" });
  }
}

async function cancelRequest(req, res) {
  if (!validId(req.params.requestId)) return res.status(400).json({ message: "Invalid request id" });
  try {
    const request = await FriendRequest.findOneAndUpdate(
      { _id: req.params.requestId, requester: req.user._id, status: "pending" },
      { status: "cancelled", respondedAt: new Date() },
      { returnDocument: "after" }
    );
    if (!request) return res.status(404).json({ message: "Outgoing pending request not found" });
    notify(req.app.get("io"), request.recipient, "friend:request-cancelled", { requestId: request._id, userId: String(req.user._id) });
    return res.json({ message: "Friend request cancelled" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to cancel friend request" });
  }
}

async function listFriends(req, res) {
  try {
    const requests = await FriendRequest.find({ status: "accepted", $or: [{ requester: req.user._id }, { recipient: req.user._id }] })
      .populate("requester recipient", publicFields).sort({ updatedAt: -1 }).lean();
    return res.json(requests.map((request) => String(request.requester._id) === String(req.user._id) ? request.recipient : request.requester));
  } catch (error) {
    return res.status(500).json({ message: "Unable to load friends" });
  }
}

async function removeFriend(req, res) {
  const friendId = String(req.params.userId);
  if (!validId(friendId)) return res.status(400).json({ message: "Invalid user id" });
  try {
    const request = await FriendRequest.findOneAndUpdate(
      { pairKey: pairKey(req.user._id, friendId), status: "accepted" },
      { status: "rejected", respondedAt: new Date() },
      { returnDocument: "after" }
    );
    if (!request) return res.status(404).json({ message: "Friend not found" });
    const io = req.app.get("io");
    io?.to(`user:${req.user._id}`).emit("friend:removed", { userId: friendId });
    io?.to(`user:${friendId}`).emit("friend:removed", { userId: String(req.user._id) });
    return res.json({ message: "Friend removed" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to remove friend" });
  }
}

async function getProfile(req, res) {
  if (!validId(req.params.userId)) return res.status(400).json({ message: "Invalid user id" });
  try {
    const user = await User.findById(req.params.userId).select("name username avatar isOnline lastSeen favouriteGenres").lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    const [mine, theirs] = await Promise.all([getFriendIds(req.user._id), getFriendIds(user._id)]);
    const theirIds = new Set(theirs.map(String));
    const mutualFriends = await User.find({ _id: { $in: mine.filter((id) => theirIds.has(String(id))) } }).select(publicFields).lean();
    const connection = await FriendRequest.findOne({ pairKey: pairKey(req.user._id, user._id) }).select("status requester recipient").lean();
    let friendship = "none";
    if (connection?.status === "accepted") friendship = "friends";
    else if (connection?.status === "pending") friendship = String(connection.requester) === String(req.user._id) ? "outgoing" : "incoming";
    return res.json({ ...user, friendship, mutualFriends });
  } catch (error) {
    return res.status(500).json({ message: "Unable to load profile" });
  }
}

module.exports = { searchUsers, getRequests, sendRequest, respondToRequest, cancelRequest, listFriends, removeFriend, getProfile };

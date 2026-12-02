const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const assert = require("node:assert/strict");
const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const { io: connectSocket } = require("../../node_modules/socket.io-client");

const User = require("../models/user");
const FriendRequest = require("../models/FriendRequest");
const Conversation = require("../models/Conversation");
const Message = require("../models/message");
const Post = require("../models/post");
const Notification = require("../models/Notification");
const MovieRecommendation = require("../models/MovieRecommendation");
const Points = require("../models/points");
const ShopItem = require("../models/ShopItem");
const UserPurchase = require("../models/UserPurchase");
const initializeChatSocket = require("../socket/chatSocket");
const { withRetryWritesDisabled } = require("../config/mongoUri");

const runId = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const createdUserIds = [];
let server;
let io;
let clientSockets = [];
const createdPostIds = [];
const createdShopItemIds = [];

async function api(baseUrl, token, url, options = {}) {
  const response = await fetch(`${baseUrl}${url}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  return { response, body };
}

function waitForSocket(socket) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Socket connection timed out")), 8000);
    socket.once("connect", () => { clearTimeout(timer); resolve(); });
    socket.once("connect_error", (error) => { clearTimeout(timer); reject(error); });
  });
}

async function register(baseUrl, suffix) {
  const { response, body } = await api(baseUrl, null, "/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: `CinePal Smoke ${runId} ${suffix}`, username: `smoke${runId}${suffix.toLowerCase()}`, email: `cinepal-smoke-${runId}-${suffix}@example.invalid`, password: "SmokeTestA1" }),
  });
  assert.equal(response.status, 201, `register ${suffix}: ${body.message || response.status}`);
  createdUserIds.push(body.user._id);
  return body;
}

async function cleanup() {
  if (mongoose.connection.readyState !== 1) return;
  const ids = createdUserIds.map((id) => new mongoose.Types.ObjectId(id));
  if (ids.length) {
    const conversations = await Conversation.find({ participants: { $in: ids } }).select("_id").lean();
    const conversationIds = conversations.map((conversation) => conversation._id);
    if (conversationIds.length) {
      await Message.deleteMany({ conversation: { $in: conversationIds } });
      await Conversation.deleteMany({ _id: { $in: conversationIds } });
    }
    await FriendRequest.deleteMany({ $or: [{ requester: { $in: ids } }, { recipient: { $in: ids } }] });
    await Notification.deleteMany({ $or: [{ recipient: { $in: ids } }, { sender: { $in: ids } }] });
    await MovieRecommendation.deleteMany({ $or: [{ sender: { $in: ids } }, { recipient: { $in: ids } }] });
    await UserPurchase.deleteMany({ user: { $in: ids } });
    await Points.deleteMany({ userId: { $in: ids } });
    await Post.deleteMany({ _id: { $in: createdPostIds } });
    await User.deleteMany({ _id: { $in: ids } });
  }
  if (createdShopItemIds.length) await ShopItem.deleteMany({ _id: { $in: createdShopItemIds } });
}

async function main() {
  const uri = process.env.TEST_MONGO_URI || process.env.MONGO_URI;
  if (!uri || !process.env.JWT_SECRET) throw new Error("Set MONGO_URI (or TEST_MONGO_URI) and JWT_SECRET in backend/.env");
  await mongoose.connect(withRetryWritesDisabled(uri), { dbName: process.env.TEST_MONGO_DB || "cinepal_social_test", serverSelectionTimeoutMS: 8000, retryWrites: false });

  const app = express();
  app.use(express.json());
  app.use("/api/auth", require("../routes/AuthRoute"));
  app.use("/api/friends", require("../routes/FriendRoutes"));
  app.use("/api/conversations", require("../routes/MessageRoutes"));
  app.use("/api/notifications", require("../routes/Notificationroutes"));
  app.use("/api/matches", require("../routes/MatchRoutes"));
  app.use("/api/recommendations", require("../routes/RecommendationRoutes"));
  app.use("/api/shop", require("../routes/ShopRoutes"));
  app.use("/api/points", require("../routes/Points"));
  app.use("/api/posts", require("../routes/postRoutes"));
  server = http.createServer(app);
  io = new Server(server, { cors: { origin: true } });
  app.set("io", io);
  initializeChatSocket(io);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const [alice, bob, charlie, dana] = await Promise.all([register(baseUrl, "A"), register(baseUrl, "B"), register(baseUrl, "C"), register(baseUrl, "D")]);

    const sharedTaste = { favouriteMovies: ['{"id":11,"title":"Shared Film"}', '{"id":12,"title":"Second Shared Film"}'], favouriteGenres: ["Science Fiction", "Drama"], favouriteDirectors: ["Christopher Nolan"], favouriteActors: ["Actor One"] };
    await api(baseUrl, alice.token, "/api/auth/profile", { method: "PUT", body: JSON.stringify(sharedTaste) });
    await api(baseUrl, charlie.token, "/api/auth/profile", { method: "PUT", body: JSON.stringify({ ...sharedTaste, favouriteMovies: ['{"id":11,"title":"Same movie, renamed"}', '{"id":12,"title":"Second Shared Film"}'], favouriteGenres: ["science fiction", "Drama"] }) });
    await api(baseUrl, dana.token, "/api/auth/profile", { method: "PUT", body: JSON.stringify({ favouriteMovies: ['{"id":99,"title":"Different Film"}'], favouriteGenres: ["Horror"], favouriteDirectors: ["Another Director"] }) });

    let result = await api(baseUrl, alice.token, `/api/friends/requests/${bob.user._id}`, { method: "POST" });
    assert.equal(result.response.status, 201, "send request");
    const requestId = result.body._id;
    result = await api(baseUrl, alice.token, `/api/friends/requests/${bob.user._id}`, { method: "POST" });
    assert.equal(result.response.status, 409, "duplicate request is rejected");
    result = await api(baseUrl, alice.token, `/api/friends/requests/${alice.user._id}`, { method: "POST" });
    assert.equal(result.response.status, 400, "self request is rejected");
    result = await api(baseUrl, bob.token, "/api/friends/requests?direction=incoming");
    assert.equal(result.body.length, 1, "incoming request is listed");
    result = await api(baseUrl, bob.token, "/api/notifications");
    const friendNotification = result.body.notifications.find((item) => item.type === "friend_request");
    assert.ok(friendNotification, "receiver gets a persisted friend-request notification");
    result = await api(baseUrl, bob.token, `/api/friends/requests/${requestId}/accept`, { method: "PATCH" });
    assert.equal(result.response.status, 200, "recipient accepts request");
    result = await api(baseUrl, alice.token, "/api/friends");
    assert.ok(result.body.some((friend) => String(friend._id) === String(bob.user._id)), "accepted friend appears in list");
    result = await api(baseUrl, alice.token, "/api/notifications");
    assert.ok(result.body.notifications.some((item) => item.type === "friend_accepted"), "request sender gets friend-accepted notification");

    result = await api(baseUrl, alice.token, "/api/matches/recommendations");
    const charlieMatch = result.body.recommendations.find((item) => String(item.user._id) === String(charlie.user._id));
    assert.ok(charlieMatch, "taste-compatible non-friend is recommended");
    assert.ok(charlieMatch.sharedMovies.includes("11"), "match explanation uses shared TMDB movie IDs");
    assert.ok(charlieMatch.sharedMovieTitles.includes("Shared Film"), "match includes the actual shared movie title");
    assert.ok(!result.body.recommendations.some((item) => String(item.user._id) === String(bob.user._id)), "existing friend is excluded");
    assert.ok(charlieMatch.score > result.body.recommendations.find((item) => String(item.user._id) === String(dana.user._id)).score, "similar profile scores above different taste");

    await User.updateOne({ _id: charlie.user._id }, { $unset: { matchmakingEnabled: 1 } });
    result = await api(baseUrl, alice.token, "/api/matches/recommendations");
    assert.ok(result.body.recommendations.some((item) => String(item.user._id) === String(charlie.user._id)), "legacy profiles without a matchmaking field remain discoverable");
    await User.updateOne({ _id: charlie.user._id }, { $set: { matchmakingEnabled: false } });
    result = await api(baseUrl, alice.token, "/api/matches/recommendations");
    assert.ok(!result.body.recommendations.some((item) => String(item.user._id) === String(charlie.user._id)), "explicit matchmaking opt-out is respected");
    await User.updateOne({ _id: charlie.user._id }, { $set: { matchmakingEnabled: true, profileVisibility: "friends" } });
    result = await api(baseUrl, alice.token, "/api/matches/recommendations");
    assert.ok(!result.body.recommendations.some((item) => String(item.user._id) === String(charlie.user._id)), "friends-only profiles are excluded from discovery");
    await User.updateOne({ _id: charlie.user._id }, { $set: { profileVisibility: "public" } });
    result = await api(baseUrl, alice.token, `/api/matches/block/${charlie.user._id}`, { method: "POST" });
    assert.equal(result.response.status, 200, "users can block a match candidate");
    result = await api(baseUrl, alice.token, "/api/matches/recommendations");
    assert.ok(!result.body.recommendations.some((item) => String(item.user._id) === String(charlie.user._id)), "blocked users are excluded");
    await api(baseUrl, alice.token, `/api/matches/block/${charlie.user._id}`, { method: "DELETE" });
    result = await api(baseUrl, alice.token, `/api/matches/recommendations/${alice.user._id}`, { method: "DELETE" });
    assert.equal(result.response.status, 400, "users cannot dismiss themselves as recommendations");

    result = await api(baseUrl, alice.token, "/api/recommendations", { method: "POST", body: JSON.stringify({ recipientId: bob.user._id, movie: { id: 11, title: "Shared Film", poster_path: "/shared.jpg", release_date: "2020-01-01", vote_average: 8.5 }, note: "This one feels made for your watchlist." }) });
    assert.equal(result.response.status, 201, "friend can send a persistent movie suggestion");
    const movieRecommendationId = result.body._id;
    result = await api(baseUrl, bob.token, "/api/notifications");
    assert.ok(result.body.notifications.some((item) => item.type === "movie_recommendation" && item.entityId === movieRecommendationId), "recipient gets a persisted movie suggestion notification");
    result = await api(baseUrl, alice.token, "/api/recommendations", { method: "POST", body: JSON.stringify({ recipientId: alice.user._id, movie: { id: 11, title: "Shared Film" } }) });
    assert.equal(result.response.status, 400, "users cannot recommend movies to themselves");
    result = await api(baseUrl, alice.token, "/api/recommendations", { method: "POST", body: JSON.stringify({ recipientId: bob.user._id, movie: { id: 11, title: "Shared Film" } }) });
    assert.equal(result.response.status, 409, "same friend and movie recommendation cannot be duplicated");
    result = await api(baseUrl, bob.token, "/api/recommendations?box=received");
    assert.equal(result.body.recommendations[0].status, "viewed", "opening the received list marks a recommendation viewed without liking it");
    assert.equal((await User.findById(alice.user._id)).points, 0, "viewing does not award points");
    const likeRequests = await Promise.all([
      api(baseUrl, bob.token, `/api/recommendations/${movieRecommendationId}/like`, { method: "POST" }),
      api(baseUrl, bob.token, `/api/recommendations/${movieRecommendationId}/like`, { method: "POST" }),
    ]);
    assert.ok(likeRequests.every((entry) => entry.response.status === 200), "recipient can like concurrently without one request failing");
    assert.equal(likeRequests.reduce((sum, entry) => sum + entry.body.reward, 0), 10, "concurrent/repeated likes award ten points exactly once");
    assert.equal((await User.findById(alice.user._id)).points, 10, "recommendation reward is granted exactly once to sender");
    result = await api(baseUrl, alice.token, "/api/notifications");
    assert.ok(result.body.notifications.some((item) => item.type === "recommendation_liked" && item.entityId === movieRecommendationId), "sender gets notified when a friend likes a recommendation");
    assert.ok(result.body.notifications.some((item) => item.type === "points" && item.entityId === movieRecommendationId), "sender gets a points-earned notification");
    result = await api(baseUrl, alice.token, "/api/recommendations", { method: "POST", body: JSON.stringify({ recipientId: bob.user._id, movie: { id: 12, title: "Second Shared Film" } }) });
    const savedRecommendationId = result.body._id;
    result = await api(baseUrl, bob.token, `/api/recommendations/${savedRecommendationId}/save`, { method: "POST" });
    assert.equal(result.body.recommendation.status, "saved", "recipient can save a movie suggestion");
    assert.ok((await User.findById(bob.user._id)).watchlist.includes("12"), "saving a recommendation adds it to the recipient watchlist");
    result = await api(baseUrl, alice.token, "/api/recommendations", { method: "POST", body: JSON.stringify({ recipientId: bob.user._id, movie: { id: 13, title: "A Dismissed Film" } }) });
    result = await api(baseUrl, bob.token, `/api/recommendations/${result.body._id}/dismiss`, { method: "POST" });
    assert.equal(result.body.recommendation.status, "dismissed", "recipient can dismiss without liking a suggestion");
    assert.equal((await User.findById(alice.user._id)).points, 10, "saving or dismissing never grants points");

    const shopItem = await ShopItem.create({ slug: `smoke-${runId}`, name: "Smoke Reward", description: "Temporary test reward", artwork: "✦", price: 7, category: "profile", kind: "frame" });
    createdShopItemIds.push(shopItem._id);
    const expensiveItem = await ShopItem.create({ slug: `smoke-expensive-${runId}`, name: "Unavailable Smoke Reward", description: "Temporary test reward", artwork: "◈", price: 100, category: "profile", kind: "theme" });
    createdShopItemIds.push(expensiveItem._id);
    const simultaneousPurchases = await Promise.all([
      api(baseUrl, alice.token, `/api/shop/items/${shopItem._id}/redeem`, { method: "POST", headers: { "Idempotency-Key": `smoke-${runId}-purchase-1` } }),
      api(baseUrl, alice.token, `/api/shop/items/${shopItem._id}/redeem`, { method: "POST", headers: { "Idempotency-Key": `smoke-${runId}-purchase-2` } }),
    ]);
    assert.ok(simultaneousPurchases.every((entry) => [200, 201].includes(entry.response.status)), "simultaneous repeat purchase requests resolve without failing");
    assert.equal((await User.findById(alice.user._id)).points, 3, "concurrent duplicate purchase charges the catalog price only once");
    result = simultaneousPurchases.find((entry) => entry.response.status === 201) || simultaneousPurchases[0];
    assert.equal(result.body.balance, 3, "server deducts the catalog price from buyer balance");
    result = await api(baseUrl, alice.token, `/api/shop/items/${shopItem._id}/redeem`, { method: "POST", headers: { "Idempotency-Key": `smoke-${runId}-purchase-3` } });
    assert.equal(result.response.status, 200, "repeat purchase returns existing ownership without charging again");
    assert.equal(result.body.balance, 3, "duplicate purchase does not double-spend points");
    result = await api(baseUrl, alice.token, `/api/shop/items/${expensiveItem._id}/redeem`, { method: "POST", headers: { "Idempotency-Key": `smoke-${runId}-purchase-4` } });
    assert.equal(result.response.status, 400, "shop refuses purchases with insufficient points");
    const ledger = await api(baseUrl, alice.token, "/api/shop/history");
    assert.equal(ledger.body.totalEarned, 10, "points ledger records earned reward");
    assert.equal(ledger.body.totalSpent, 7, "points ledger records shop spend");
    assert.equal(ledger.body.balance, 3, "points ledger balance matches user balance");
    assert.equal(await Points.countDocuments({ userId: alice.user._id, relatedType: "recommendation", relatedId: movieRecommendationId }), 1, "reward ledger has only one idempotent transaction");
    assert.equal(await Notification.countDocuments({ recipient: alice.user._id, type: "shop_purchase", entityId: String(simultaneousPurchases[0].body.purchase?._id || simultaneousPurchases[1].body.purchase?._id) }), 1, "duplicate requests create one purchase notification");
    result = await api(baseUrl, bob.token, `/api/shop/items/${shopItem._id}/redeem`, { method: "POST", headers: { "Idempotency-Key": `smoke-${runId}-purchase-5` } });
    assert.equal(result.response.status, 400, "recipient cannot spend points they did not earn");

    result = await api(baseUrl, alice.token, `/api/conversations/with/${bob.user._id}`, { method: "POST" });
    assert.equal(result.response.status, 200, "friend conversation starts");
    const conversationId = result.body._id;
    result = await api(baseUrl, charlie.token, `/api/conversations/${conversationId}/messages`);
    assert.equal(result.response.status, 404, "non-friend cannot read the conversation");

    const socketAlice = connectSocket(baseUrl, { auth: { token: alice.token }, transports: ["websocket"] });
    const socketBob = connectSocket(baseUrl, { auth: { token: bob.token }, transports: ["websocket"] });
    clientSockets = [socketAlice, socketBob];
    await Promise.all([waitForSocket(socketAlice), waitForSocket(socketBob)]);
    const join = (socket) => new Promise((resolve, reject) => socket.emit("conversation:join", { conversationId }, (result) => result?.error ? reject(new Error(result.error)) : resolve(result)));
    await Promise.all([join(socketAlice), join(socketBob)]);
    const liveRecommendationEvent = new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error("Real-time movie recommendation timed out")), 8000); socketBob.once("recommendation:new", (record) => { clearTimeout(timer); resolve(record); }); });
    const liveRecommendationNotification = new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error("Real-time recommendation notification timed out")), 8000); socketBob.once("notification:new", (record) => { if (record.type === "movie_recommendation") { clearTimeout(timer); resolve(record); } }); });
    result = await api(baseUrl, alice.token, "/api/recommendations", { method: "POST", body: JSON.stringify({ recipientId: bob.user._id, movie: { id: 14, title: "Live Shared Film" }, note: "A live event test" }) });
    assert.equal(result.response.status, 201, "movie recommendation is accepted while both friends are online");
    assert.equal((await liveRecommendationEvent).movie.title, "Live Shared Film", "recipient receives the movie card over Socket.IO");
    assert.equal((await liveRecommendationNotification).type, "movie_recommendation", "recipient receives the recommendation notification over Socket.IO");
    await api(baseUrl, bob.token, `/api/recommendations/${result.body._id}/dismiss`, { method: "POST" });
    const messageNotificationLive = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Real-time message notification timed out")), 8000);
      socketBob.once("notification:new", (notification) => { clearTimeout(timer); resolve(notification); });
    });
    const delivered = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Real-time message delivery timed out")), 8000);
      socketBob.once("message:new", (message) => { clearTimeout(timer); resolve(message); });
    });
    const socketAck = new Promise((resolve, reject) => socketAlice.timeout(8000).emit("message:send", { conversationId, content: "Smoke test live message" }, (error, response) => error || response?.error ? reject(new Error(response?.error || "send timeout")) : resolve(response)));
    const [liveMessage] = await Promise.all([delivered, socketAck.then((result) => result.message)]);
    assert.ok(liveMessage?._id, "Socket.IO persisted and delivered the message");
    const liveNotification = await messageNotificationLive;
    assert.equal(liveNotification.type, "message", "recipient receives real-time message notification");
    result = await api(baseUrl, bob.token, "/api/notifications");
    assert.ok(result.body.notifications.some((item) => item.type === "message"), "private message creates a persisted notification");

    const { response: postResponse, body: post } = await api(baseUrl, alice.token, "/api/posts", { method: "POST", body: JSON.stringify({ text: "A smoke-test movie note", movie: { id: "11", title: "Shared Film" }, rating: 9 }) });
    assert.equal(postResponse.status, 201, "movie review post created");
    createdPostIds.push(post._id);
    result = await api(baseUrl, charlie.token, `/api/posts/like/${post._id}`, { method: "PUT" });
    assert.equal(result.response.status, 200, "another user can like a review");
    result = await api(baseUrl, alice.token, "/api/notifications");
    assert.ok(result.body.notifications.some((item) => item.type === "like" && String(item.entityId) === String(post._id)), "review author gets like notification");
    const unreadBefore = (await api(baseUrl, alice.token, "/api/notifications/unread-count")).body.count;
    const likeNotification = result.body.notifications.find((item) => item.type === "like" && String(item.entityId) === String(post._id));
    result = await api(baseUrl, alice.token, `/api/notifications/${likeNotification._id}/read`, { method: "PUT" });
    assert.equal(result.response.status, 200, "recipient can mark notification read");
    assert.equal((await api(baseUrl, alice.token, "/api/notifications/unread-count")).body.count, unreadBefore - 1, "unread count updates after read");
    result = await api(baseUrl, charlie.token, `/api/notifications/${friendNotification._id}/read`, { method: "PUT" });
    assert.equal(result.response.status, 404, "another account cannot mark someone else's notification read");
    result = await api(baseUrl, alice.token, `/api/notifications/${likeNotification._id}`, { method: "DELETE" });
    assert.equal(result.response.status, 200, "recipient can dismiss a notification");
    assert.ok(!(await api(baseUrl, alice.token, "/api/notifications")).body.notifications.some((item) => String(item._id) === String(likeNotification._id)), "dismissed notification is no longer listed");

    result = await api(baseUrl, alice.token, "/api/matches/recommendations?minScore=40&genre=science%20fiction&q=smoke");
    assert.ok(result.body.recommendations.some((item) => String(item.user._id) === String(charlie.user._id)), "match filters work");
    result = await api(baseUrl, alice.token, `/api/matches/recommendations/${charlie.user._id}`, { method: "DELETE" });
    assert.equal(result.response.status, 200, "recommendation can be dismissed");
    result = await api(baseUrl, alice.token, "/api/matches/recommendations");
    assert.ok(!result.body.recommendations.some((item) => String(item.user._id) === String(charlie.user._id)), "dismissed match stays excluded");

    result = await api(baseUrl, bob.token, `/api/conversations/${conversationId}/messages`);
    assert.equal(result.response.status, 200, "friend can read persisted history");
    const message = result.body.messages.find((entry) => String(entry._id) === String(liveMessage._id));
    assert.ok(message, "persisted message appears in history");
    const persistedMessage = await Message.findById(message._id).lean();
    assert.ok(persistedMessage.readBy.some((id) => String(id) === String(bob.user._id)), "history access records a read receipt");
    result = await api(baseUrl, bob.token, `/api/conversations/${conversationId}/messages/${message._id}/reaction`, { method: "PUT", body: JSON.stringify({ emoji: "🎬" }) });
    assert.equal(result.response.status, 200, "friend can react to message");
    result = await api(baseUrl, alice.token, `/api/conversations/${conversationId}/messages/${message._id}`, { method: "PUT", body: JSON.stringify({ content: "Edited smoke test message" }) });
    assert.equal(result.response.status, 200, "sender can edit own message");
    result = await api(baseUrl, charlie.token, `/api/conversations/${conversationId}/messages/${message._id}`, { method: "DELETE" });
    assert.equal(result.response.status, 404, "non-friend cannot access or delete a message");
    result = await api(baseUrl, alice.token, `/api/conversations/${conversationId}/messages/${message._id}`, { method: "DELETE" });
    assert.equal(result.response.status, 200, "sender can delete own message");

    result = await api(baseUrl, alice.token, `/api/friends/requests/${charlie.user._id}`, { method: "POST" });
    assert.equal(result.response.status, 201, "second request can be sent");
    const secondRequestId = result.body._id;
    result = await api(baseUrl, charlie.token, `/api/friends/requests/${secondRequestId}/reject`, { method: "PATCH" });
    assert.equal(result.response.status, 200, "recipient can reject a request");
    result = await api(baseUrl, alice.token, `/api/friends/requests/${charlie.user._id}`, { method: "POST" });
    assert.equal(result.response.status, 201, "rejected request can be sent again");
    result = await api(baseUrl, alice.token, `/api/friends/requests/${result.body._id}`, { method: "DELETE" });
    assert.equal(result.response.status, 200, "sender can cancel an outgoing request");

    result = await api(baseUrl, alice.token, `/api/friends/${bob.user._id}`, { method: "DELETE" });
    assert.equal(result.response.status, 200, "friend can be removed");
    result = await api(baseUrl, alice.token, `/api/conversations/${conversationId}/messages`);
    assert.equal(result.response.status, 404, "removed friend loses conversation access");

    console.log("Social smoke passed: friend workflows, notifications, match privacy/ranking/filters, movie suggestions and idempotent rewards, shop purchases/ledger, authorized real-time chat and message controls.");
  } finally {
    clientSockets.forEach((socket) => socket.disconnect());
    await new Promise((resolve) => io.close(resolve));
    await cleanup();
    await mongoose.disconnect();
  }
}

main().catch(async (error) => {
  console.error(error.message);
  try { await cleanup(); } catch (cleanupError) { console.error(`Test cleanup failed: ${cleanupError.message}`); }
  if (io) await new Promise((resolve) => io.close(resolve));
  else if (server?.listening) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});

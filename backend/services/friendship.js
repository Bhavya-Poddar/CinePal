const FriendRequest = require("../models/FriendRequest");

const pairKey = (first, second) => [String(first), String(second)].sort().join(":");

async function areFriends(first, second) {
  if (!first || !second || String(first) === String(second)) return false;
  return Boolean(await FriendRequest.exists({ pairKey: pairKey(first, second), status: "accepted" }));
}

async function getFriendIds(userId) {
  const requests = await FriendRequest.find({
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  }).select("requester recipient").lean();
  return requests.map((request) => String(request.requester) === String(userId) ? request.recipient : request.requester);
}

module.exports = { areFriends, getFriendIds, pairKey };

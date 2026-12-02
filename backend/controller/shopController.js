const mongoose = require("mongoose");
const ShopItem = require("../models/ShopItem");
const UserPurchase = require("../models/UserPurchase");
const Points = require("../models/points");
const User = require("../models/user");
const { createNotification } = require("../services/notifications");

async function listItems(req, res) {
  try {
    const userId = req.user._id;
    const ownedRows = await UserPurchase.find({ user: userId, status: "completed" }).select("item equipped").lean();
    const owned = new Set(ownedRows.map((row) => String(row.item)));
    const items = await ShopItem.find({ active: true, availability: { $ne: "unavailable" } }).sort({ category: 1, popularity: -1, price: 1 }).lean();
    const user = await User.findById(userId).select("points equippedRewards").lean();
    return res.json({ items: items.map((item) => ({ ...item, owned: owned.has(String(item._id)), equipped: Boolean(ownedRows.find((row) => String(row.item) === String(item._id))?.equipped) })), balance: user?.points || 0, equippedRewards: user?.equippedRewards || [] });
  } catch (_error) { return res.status(500).json({ message: "Unable to load CinePal Shop" }); }
}

async function redeem(req, res) {
  if (!mongoose.isValidObjectId(req.params.itemId)) return res.status(400).json({ message: "Choose a valid reward" });
  const key = String(req.get("Idempotency-Key") || req.body?.idempotencyKey || "").trim();
  if (!/^[A-Za-z0-9:_-]{12,120}$/.test(key)) return res.status(400).json({ message: "A valid idempotency key is required" });
  let item;
  let purchase;
  let balance;
  let alreadyOwned = false;
  try {
    item = await ShopItem.findOne({ _id: req.params.itemId, active: true, availability: { $ne: "unavailable" } }).lean();
    if (!item) return res.status(404).json({ message: "Reward is unavailable" });
    purchase = await UserPurchase.findOne({ user: req.user._id, item: item._id });
    if (purchase?.status === "completed") return res.status(200).json({ purchase: await UserPurchase.findById(purchase._id).populate("item").lean(), balance: (await User.findById(req.user._id).select("points").lean()).points, alreadyOwned: true });
    if (!purchase) {
      try { purchase = await UserPurchase.create({ user: req.user._id, item: item._id, pricePaid: item.price, idempotencyKey: key, status: "pending" }); }
      catch (error) {
        if (error.code !== 11000) throw error;
        purchase = await UserPurchase.findOne({ user: req.user._id, item: item._id });
        if (!purchase) return res.status(409).json({ message: "This purchase request was already processed" });
        if (purchase.status === "completed") return res.status(200).json({ purchase: await UserPurchase.findById(purchase._id).populate("item").lean(), balance: (await User.findById(req.user._id).select("points").lean()).points, alreadyOwned: true });
      }
    }
    const price = purchase.pricePaid;
    const ledgerKey = `purchase:${purchase._id}`;
    const ledgerEntry = { _id: new mongoose.Types.ObjectId(), idempotencyKey: ledgerKey, amount: price, type: "redeemed", reason: `Redeemed ${item.name}`, relatedType: "purchase", relatedId: purchase._id, relatedTitle: item.name };
    const balanceAfter = { $add: [{ $ifNull: ["$points", 0] }, -price] };
    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user._id, points: { $gte: price }, redeemedPurchaseIds: { $ne: String(purchase._id) } },
      [{ $set: {
        points: balanceAfter,
        redeemedPurchaseIds: { $concatArrays: [{ $ifNull: ["$redeemedPurchaseIds", []] }, [String(purchase._id)]] },
        pointsLedger: { $concatArrays: [
          { $ifNull: ["$pointsLedger", []] },
          [{ $mergeObjects: [ledgerEntry, { balanceAfter, createdAt: new Date() }] }],
        ] },
      } }],
      { returnDocument: "after", updatePipeline: true }
    );
    if (updatedUser) {
      balance = updatedUser.points;
      await ShopItem.updateOne({ _id: item._id }, { $inc: { popularity: 1 } });
    } else {
      const currentUser = await User.findById(req.user._id).select("points redeemedPurchaseIds").lean();
      if (!currentUser?.redeemedPurchaseIds?.includes(String(purchase._id))) return res.status(400).json({ message: "You do not have enough CinePal points" });
      balance = currentUser.points;
      alreadyOwned = true;
    }
    await UserPurchase.updateOne({ _id: purchase._id, status: "pending" }, { $set: { status: "completed" } });
    await recordLedgerMirror(req.user._id, ledgerEntry, balance).catch((error) => console.error("[shop.ledger-mirror]", error.message));
  } catch (error) {
    return res.status(500).json({ message: "Unable to redeem reward" });
  }
  const populated = await UserPurchase.findById(purchase._id).populate("item").lean();
  await createNotification({ io: req.app.get("io"), recipient: req.user._id, sender: req.user._id, allowSelf: true, idempotent: true, type: "shop_purchase", message: `You redeemed ${populated.item?.name || "a CinePal reward"}`, targetUrl: "/shop?tab=owned", entityType: "purchase", entityId: String(purchase._id), dedupeKey: `shop-purchase:${purchase._id}` }).catch((error) => console.error("[shop.notification]", error.message));
  req.app.get("io")?.to(`user:${req.user._id}`).emit("points:updated", { points: balance });
  return res.status(alreadyOwned ? 200 : 201).json({ purchase: populated, balance, alreadyOwned });
}

async function owned(req, res) {
  try {
    const purchases = await UserPurchase.find({ user: req.user._id, status: "completed" }).populate("item").sort({ createdAt: -1 }).lean();
    const user = await User.findById(req.user._id).select("equippedRewards").lean();
    return res.json({ purchases, equippedRewards: user?.equippedRewards || [] });
  } catch (_error) { return res.status(500).json({ message: "Unable to load owned rewards" }); }
}

async function equip(req, res) {
  if (!mongoose.isValidObjectId(req.params.itemId) || typeof req.body.equipped !== "boolean") return res.status(400).json({ message: "Choose a valid reward and equip state" });
  try {
    const purchase = await UserPurchase.findOne({ user: req.user._id, item: req.params.itemId, status: "completed" }).populate("item", "kind");
    if (!purchase) return res.status(404).json({ message: "You do not own this reward" });
    purchase.equipped = req.body.equipped;
    await purchase.save();
    await User.updateOne({ _id: req.user._id }, req.body.equipped ? { $addToSet: { equippedRewards: purchase.item._id } } : { $pull: { equippedRewards: purchase.item._id } });
    const equippedRewards = await User.findById(req.user._id).select("equippedRewards").lean();
    return res.json({ equippedRewards: equippedRewards?.equippedRewards || [] });
  } catch (_error) { return res.status(500).json({ message: "Unable to update profile reward" }); }
}

async function history(req, res) {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 30, 1), 100);
    const user = await User.findById(req.user._id).select("points pointsLedger").lean();
    const legacy = await Points.find({ userId: req.user._id, idempotencyKey: { $exists: false } }).sort({ createdAt: -1 }).lean();
    const transactions = [...(user?.pointsLedger || []), ...legacy].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0, limit);
    const legacyEarned = legacy.filter((entry) => entry.type === "earned").reduce((sum, entry) => sum + entry.amount, 0);
    const legacySpent = legacy.filter((entry) => entry.type === "redeemed").reduce((sum, entry) => sum + entry.amount, 0);
    const totalEarned = (user?.pointsLedger || []).filter((entry) => entry.type === "earned").reduce((sum, entry) => sum + entry.amount, 0) + legacyEarned;
    const totalSpent = (user?.pointsLedger || []).filter((entry) => entry.type === "redeemed").reduce((sum, entry) => sum + entry.amount, 0) + legacySpent;
    return res.json({ transactions, balance: user?.points || 0, totalEarned, totalSpent });
  } catch (_error) { return res.status(500).json({ message: "Unable to load points history" }); }
}

async function balance(req, res) {
  try {
    const user = await User.findById(req.user._id).select("points pointsLedger").lean();
    const legacy = await Points.find({ userId: req.user._id, idempotencyKey: { $exists: false } }).select("amount type").lean();
    const ledger = user?.pointsLedger || [];
    return res.json({ points: user?.points || 0, totalEarned: ledger.filter((entry) => entry.type === "earned").reduce((sum, entry) => sum + entry.amount, 0) + legacy.filter((entry) => entry.type === "earned").reduce((sum, entry) => sum + entry.amount, 0), totalSpent: ledger.filter((entry) => entry.type === "redeemed").reduce((sum, entry) => sum + entry.amount, 0) + legacy.filter((entry) => entry.type === "redeemed").reduce((sum, entry) => sum + entry.amount, 0) });
  } catch (_error) { return res.status(500).json({ message: "Unable to load points balance" }); }
}

async function recordLedgerMirror(userId, entry, balanceAfter) {
  return Points.updateOne({ idempotencyKey: entry.idempotencyKey }, { $setOnInsert: { userId, ...entry, balanceAfter } }, { upsert: true });
}

module.exports = { listItems, redeem, owned, equip, history, balance };

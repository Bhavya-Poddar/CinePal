const mongoose = require("mongoose");

const userPurchaseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  item: { type: mongoose.Schema.Types.ObjectId, ref: "ShopItem", required: true },
  pricePaid: { type: Number, required: true, min: 1 },
  idempotencyKey: { type: String, required: true, unique: true },
  equipped: { type: Boolean, default: false },
  status: { type: String, enum: ["pending", "completed"], default: "pending", index: true },
}, { timestamps: true });

userPurchaseSchema.index({ user: 1, item: 1 }, { unique: true });
userPurchaseSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("UserPurchase", userPurchaseSchema);

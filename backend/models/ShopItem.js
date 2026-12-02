const mongoose = require("mongoose");

const shopItemSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 360 },
  artwork: { type: String, default: "", maxlength: 300 },
  price: { type: Number, required: true, min: 1 },
  category: { type: String, enum: ["profile", "cinepal", "social"], required: true, index: true },
  kind: { type: String, enum: ["frame", "badge", "avatar", "theme", "label"], required: true },
  availability: { type: String, enum: ["available", "limited", "unavailable"], default: "available" },
  active: { type: Boolean, default: true, index: true },
  oneTime: { type: Boolean, default: true },
  popularity: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model("ShopItem", shopItemSchema);

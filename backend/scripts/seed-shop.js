require("dotenv").config();
const mongoose = require("mongoose");
const ShopItem = require("../models/ShopItem");

const items = [
  { slug: "midnight-frame", name: "Midnight Frame", description: "A polished violet edge for your CinePal profile portrait.", artwork: "◈", price: 120, category: "profile", kind: "frame" },
  { slug: "silver-screen-badge", name: "Silver Screen Badge", description: "A quiet badge for the friend who always has a film to recommend.", artwork: "✦", price: 180, category: "cinepal", kind: "badge" },
  { slug: "indigo-afterglow", name: "Indigo Afterglow", description: "A deep indigo profile accent inspired by late-night cinema.", artwork: "◉", price: 240, category: "profile", kind: "theme" },
  { slug: "double-feature-label", name: "Double Feature", description: "A distinctive movie-lover label for your profile.", artwork: "Ⅱ", price: 95, category: "social", kind: "label" },
  { slug: "premiere-frame", name: "Premiere Frame", description: "A refined premiere-night frame for your profile portrait.", artwork: "✧", price: 320, category: "profile", kind: "frame" },
  { slug: "cinephile-mark", name: "Cinephile Mark", description: "An exclusive mark for members who bring great film picks to their circle.", artwork: "▣", price: 400, category: "cinepal", kind: "badge" },
];

async function main() {
  if (!process.env.MONGO_URI) throw new Error("Set MONGO_URI in backend/.env");
  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB_NAME || undefined, retryWrites: false });
  for (const item of items) await ShopItem.updateOne({ slug: item.slug }, { $setOnInsert: { ...item, active: true, availability: "available", oneTime: true } }, { upsert: true });
  console.log(`Shop catalog ready (${items.length} stable items; existing items preserved).`);
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());

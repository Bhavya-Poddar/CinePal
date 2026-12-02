const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/user");
const FriendRequest = require("../models/FriendRequest");
const Post = require("../models/post");
const MovieCommunity = require("../models/MovieCommunity");
const CommunityMembership = require("../models/CommunityMembership");
const Notification = require("../models/Notification");
const { pairKey } = require("../services/friendship");

const DEMO_PASSWORD = "CinePalDemo2026!";
const people = [
  { name: "Christopher Vale", username: "chrisframes", email: "christopher@demo.cinepal.test", avatar: "/avatars/indigo.svg", bio: "Somewhere between a black hole and the end credits.", favouriteGenres: ["Science Fiction", "Adventure"], favouriteMovies: [JSON.stringify({ id: 157336, title: "Interstellar", poster: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg" })] },
  { name: "Olivia Hart", username: "oliviathrills", email: "olivia@demo.cinepal.test", avatar: "/avatars/rose.svg", bio: "I like my mysteries layered and my endings earned.", favouriteGenres: ["Thriller", "Mystery"], favouriteMovies: [JSON.stringify({ id: 807, title: "Se7en", poster: "/69Sns8WoET6CfaYlIkHbla4l7nC.jpg" })] },
  { name: "Ethan Cole", username: "ethancuts", email: "ethan@demo.cinepal.test", avatar: "/avatars/blue.svg", bio: "Nolan films, nonlinear nights, strong coffee.", favouriteGenres: ["Drama", "Science Fiction"], favouriteMovies: [JSON.stringify({ id: 27205, title: "Inception", poster: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg" })] },
  { name: "Sophia Bennett", username: "sophiasees", email: "sophia@demo.cinepal.test", avatar: "/avatars/violet.svg", bio: "Here for sweeping romances and quiet character studies.", favouriteGenres: ["Romance", "Drama"], favouriteMovies: [JSON.stringify({ id: 438631, title: "Dune", poster: "/d5NXSklXo0qyIYkgV94XAgMIckC.jpg" })] },
  { name: "Daniel Reyes", username: "danielafterdark", email: "daniel@demo.cinepal.test", avatar: "/avatars/amber.svg", bio: "Horror is better with the lights off and friends nearby.", favouriteGenres: ["Horror", "Thriller"], favouriteMovies: [JSON.stringify({ id: 694, title: "The Shining", poster: "/xazWoLealQwEgqZ89MLZklLZD3k.jpg" })] },
  { name: "Ava Nakamura", username: "avanimates", email: "ava@demo.cinepal.test", avatar: "/avatars/teal.svg", bio: "Animated worlds, hand-drawn details, big feelings.", favouriteGenres: ["Animation", "Fantasy"], favouriteMovies: [JSON.stringify({ id: 129, title: "Spirited Away", poster: "/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg" })] },
  { name: "Noah Brooks", username: "noahaction", email: "noah@demo.cinepal.test", avatar: "/avatars/blue.svg", bio: "Set pieces, stunt work, and one more chase scene.", favouriteGenres: ["Action", "Adventure"], favouriteMovies: [JSON.stringify({ id: 76341, title: "Mad Max: Fury Road", poster: "/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg" })] },
  { name: "Maya Laurent", username: "mayaclassics", email: "maya@demo.cinepal.test", avatar: "/avatars/rose.svg", bio: "Old Hollywood, restored prints, and a perfect final shot.", favouriteGenres: ["Drama", "Romance"], favouriteMovies: [JSON.stringify({ id: 238, title: "The Godfather", poster: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg" })] },
];

const friendships = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [4, 5], [6, 7]];
const pending = [[5, 0], [7, 2], [3, 6]];
const movies = [
  { tmdbId: 157336, title: "Interstellar", posterPath: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", backdropPath: "/xJHokMbljvjADYdit5fK5VQsXEG.jpg", releaseDate: "2014-11-05", overview: "A team travels beyond this galaxy to discover whether mankind has a future among the stars.", voteAverage: 8.7, genreIds: [12, 18, 878] },
  { tmdbId: 129, title: "Spirited Away", posterPath: "/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg", backdropPath: "/6oaL4DP75yABrd5EbC4H2zq5ghc.jpg", releaseDate: "2001-07-20", overview: "A young girl enters a world ruled by spirits and strange, unforgettable characters.", voteAverage: 8.5, genreIds: [16, 10751, 14] },
  { tmdbId: 807, title: "Se7en", posterPath: "/69Sns8WoET6CfaYlIkHbla4l7nC.jpg", backdropPath: "/2iKXH5Cx8lIHQy0wNI3A1xBjqgR.jpg", releaseDate: "1995-09-22", overview: "Two detectives investigate a series of crimes inspired by the seven deadly sins.", voteAverage: 8.4, genreIds: [80, 9648, 53] },
];

async function seed() {
  if (process.env.NODE_ENV !== "development") throw new Error("Refusing to seed: set NODE_ENV=development explicitly.");
  if (process.env.ALLOW_DEMO_SEED !== "CINEPAL_DEMO") throw new Error("Set ALLOW_DEMO_SEED=CINEPAL_DEMO to confirm this development-only seed.");
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) throw new Error("MONGO_URI and JWT_SECRET must be configured.");
  if (/prod/i.test(process.env.MONGO_URI)) throw new Error("Refusing to seed a Mongo URI that appears to target production.");
  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB_NAME || undefined, retryWrites: false });
  const password = await bcrypt.hash(DEMO_PASSWORD, 12);
  const users = [];
  try {
    for (const person of people) {
      const [emailOwner, usernameOwner] = await Promise.all([User.findOne({ email: person.email }), User.findOne({ username: person.username })]);
      if (emailOwner && emailOwner.username !== person.username) throw new Error(`Email ${person.email} is already used by a non-demo account; no database records were changed.`);
      if (usernameOwner && usernameOwner.email !== person.email) throw new Error(`Username ${person.username} already belongs to another account; no database records were changed.`);
    }
    for (const person of people) {
      let user = await User.findOne({ email: person.email });
      if (!user) {
        const usernameOwner = await User.findOne({ username: person.username });
        if (usernameOwner) throw new Error(`Cannot create ${person.username}: that username already belongs to another account.`);
        user = await User.create({ ...person, password, onboardingCompleted: true });
        console.log(`Created ${person.username}`);
      } else if (user.username !== person.username) {
        throw new Error(`Email ${person.email} is already used by a non-demo account; no changes made to it.`);
      } else {
        console.log(`Kept existing ${person.username}`);
      }
      users.push(user);
    }

    for (const [a, b] of friendships) {
      const key = pairKey(users[a]._id, users[b]._id);
      if (!await FriendRequest.exists({ pairKey: key })) await FriendRequest.create({ pairKey: key, requester: users[a]._id, recipient: users[b]._id, status: "accepted", respondedAt: new Date() });
    }
    for (const [from, to] of pending) {
      const key = pairKey(users[from]._id, users[to]._id);
      if (!await FriendRequest.exists({ pairKey: key })) await FriendRequest.create({ pairKey: key, requester: users[from]._id, recipient: users[to]._id, status: "pending" });
    }

    const communities = [];
    for (const movie of movies) communities.push(await MovieCommunity.findOneAndUpdate({ tmdbId: movie.tmdbId }, { $setOnInsert: movie }, { upsert: true, new: true, setDefaultsOnInsert: true }));
    const memberMap = [[0, 1, 2, 6], [2, 3, 5, 7], [1, 3, 4, 5]];
    for (let ci = 0; ci < communities.length; ci += 1) {
      for (const ui of memberMap[ci]) await CommunityMembership.updateOne({ community: communities[ci]._id, user: users[ui]._id }, { $setOnInsert: { community: communities[ci]._id, user: users[ui]._id, unreadChatCount: 0 } }, { upsert: true });
    }

    const posts = [
      { ui: 0, ci: 0, text: "The docking sequence still makes my palms sweat, even when I know exactly how it ends.", rating: 10, type: "review", spoiler: false },
      { ui: 2, ci: 0, text: "The way the score turns time into something you can almost touch is still incredible.", rating: 9, type: "review", spoiler: false },
      { ui: 5, ci: 1, text: "Which small detail in the bathhouse did you notice only on a rewatch?", type: "question", spoiler: false },
      { ui: 1, ci: 2, text: "The final shot reframes the whole investigation. What was your first read?", type: "discussion", spoiler: true },
    ];
    for (const item of posts) {
      const found = await Post.exists({ community: communities[item.ci]._id, user: users[item.ui]._id, text: item.text });
      if (!found) await Post.create({ community: communities[item.ci]._id, user: users[item.ui]._id, text: item.text, movie: { id: String(movies[item.ci].tmdbId), title: movies[item.ci].title, poster: movies[item.ci].posterPath, releaseDate: movies[item.ci].releaseDate }, rating: item.rating || null, postType: item.type, isSpoiler: item.spoiler });
    }

    const notifications = [[1, 0, "follow", "Christopher Vale is now in your film circle."], [0, 5, "comment", "Ava Nakamura joined the conversation."], [2, 7, "like", "Maya Laurent liked your movie note."]];
    for (const [recipient, sender, type, message] of notifications) {
      if (!await Notification.exists({ recipient: users[recipient]._id, sender: users[sender]._id, type, message })) await Notification.create({ recipient: users[recipient]._id, sender: users[sender]._id, type, message, read: false });
    }
    console.log(`Demo seed complete. ${users.length} demo accounts are available; shared password is documented in DEMO_ACCOUNTS.md.`);
  } finally { await mongoose.disconnect(); }
}

seed().catch((error) => { console.error(error.message); process.exitCode = 1; });

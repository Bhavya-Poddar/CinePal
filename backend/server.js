const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const postRoutes = require("./routes/postRoutes");
const initializeChatSocket = require("./socket/chatSocket");
const { withRetryWritesDisabled } = require("./config/mongoUri");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/uploads/avatars", express.static(path.resolve(__dirname, "public/uploads/avatars"), { maxAge: "7d", immutable: true, fallthrough: false }));
app.use("/avatars", express.static(path.resolve(__dirname, "public/avatars"), { maxAge: "30d", immutable: true, fallthrough: false }));

app.use("/api/auth", require("./routes/AuthRoute"));
app.use("/api/match", require("./routes/MatchingRoutes"));
app.use("/api/points", require("./routes/Points"));
app.use("/api/posts", postRoutes);
app.use("/api/friends", require("./routes/FriendRoutes"));
app.use("/api/conversations", require("./routes/MessageRoutes"));
app.use("/api/communities", require("./routes/CommunityRoutes"));
app.use("/api/users", require("./routes/Followroutes"));
app.use("/api/notifications", require("./routes/Notificationroutes"));
app.use("/api/matches", require("./routes/MatchRoutes"));
app.use("/api/recommendations", require("./routes/RecommendationRoutes"));
app.use("/api/shop", require("./routes/ShopRoutes"));
app.get("/", (req, res) => res.json({ message: "Welcome to the backend of Cinepal" }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || true } });
app.set("io", io);
initializeChatSocket(io);

mongoose.connect(withRetryWritesDisabled(process.env.MONGO_URI), { dbName: process.env.MONGO_DB_NAME || undefined, retryWrites: false })
  .then(() => console.log("connected to MongoDB"))
  .catch((error) => console.error("MongoDB connection failed:", error.message));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server is running on port ${PORT}`));

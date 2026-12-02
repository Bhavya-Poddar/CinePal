const express = require("express");
const protect = require("../middleware/AuthMiddleware");
const {
  searchUsers, getRequests, sendRequest, respondToRequest, cancelRequest, listFriends, removeFriend, getProfile,
} = require("../controller/friendController");

const router = express.Router();
router.use(protect);
router.get("/search", searchUsers);
router.get("/requests", getRequests);
router.post("/requests/:userId", sendRequest);
router.patch("/requests/:requestId/accept", (req, res) => { req.params.action = "accept"; return respondToRequest(req, res); });
router.patch("/requests/:requestId/reject", (req, res) => { req.params.action = "reject"; return respondToRequest(req, res); });
router.delete("/requests/:requestId", cancelRequest);
router.get("/profile/:userId", getProfile);
router.get("/", listFriends);
router.delete("/:userId", removeFriend);

module.exports = router;

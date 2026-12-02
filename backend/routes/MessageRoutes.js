const express = require("express");
const protect = require("../middleware/AuthMiddleware");
const {
  startConversation, listConversations, getMessages, postMessage, putMessage, deleteMessage, toggleReaction, readMessages,
} = require("../controller/messageController");

const router = express.Router();
router.use(protect);
router.get("/", listConversations);
router.post("/with/:userId", startConversation);
router.get("/:conversationId/messages", getMessages);
router.post("/:conversationId/messages", postMessage);
router.put("/:conversationId/messages/:messageId", putMessage);
router.delete("/:conversationId/messages/:messageId", deleteMessage);
router.put("/:conversationId/messages/:messageId/reaction", toggleReaction);
router.post("/:conversationId/read", readMessages);

module.exports = router;

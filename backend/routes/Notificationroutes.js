const express = require("express");
const protect = require("../middleware/AuthMiddleware");
const controller = require("../controller/notificationController");

const router = express.Router();
router.use(protect);
router.get("/unread-count", controller.getUnreadCount);
router.get("/", controller.getNotifications);
router.put("/mark-all-read", controller.markAllRead);
router.put("/:id/read", controller.markRead);
router.delete("/:id", controller.dismissNotification);

module.exports = router;

const express = require("express");
const protect = require("../middleware/AuthMiddleware");
const controller = require("../controller/recommendationController");

const router = express.Router();
router.use(protect);
router.get("/", controller.list);
router.post("/", controller.send);
router.post("/:id/view", controller.markViewed);
router.post("/:id/like", controller.like);
router.post("/:id/save", controller.save);
router.post("/:id/dismiss", controller.dismiss);
module.exports = router;

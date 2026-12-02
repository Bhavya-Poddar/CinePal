const express = require("express");
const protect = require("../middleware/AuthMiddleware");
const controller = require("../controller/matchController");

const router = express.Router();
router.use(protect);
router.get("/recommendations", controller.recommendations);
router.post("/block/:userId", controller.blockUser);
router.delete("/block/:userId", controller.unblockUser);
router.delete("/recommendations/:userId", controller.dismissRecommendation);
router.put("/preferences", controller.preferences);

module.exports = router;

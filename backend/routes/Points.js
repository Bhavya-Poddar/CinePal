const express = require("express");
const protect = require("../middleware/AuthMiddleware");
const controller = require("../controller/shopController");

const router = express.Router();
router.use(protect);
router.get("/balance", controller.balance);
router.get("/history", controller.history);
// Compatibility endpoint: redemption now requires a real shop item and server-side price.
router.post("/redeem", (req, res) => {
  req.params.itemId = String(req.body?.itemId || "");
  return controller.redeem(req, res);
});
module.exports = router;

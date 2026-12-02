const express = require("express");
const protect = require("../middleware/AuthMiddleware");
const controller = require("../controller/shopController");

const router = express.Router();
router.use(protect);
router.get("/items", controller.listItems);
router.post("/items/:itemId/redeem", controller.redeem);
router.get("/owned", controller.owned);
router.patch("/owned/:itemId/equip", controller.equip);
router.get("/history", controller.history);
router.get("/balance", controller.balance);
module.exports = router;

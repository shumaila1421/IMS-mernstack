const express = require("express");
const { getStockMovements } = require("../controllers/stockMovement.controller");
const authMiddleware = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");

const router = express.Router();

// Stock history sirf admin aur manager dekh sakte hain.
router.get("/", authMiddleware, allowRoles("admin", "manager"), getStockMovements);

module.exports = router;

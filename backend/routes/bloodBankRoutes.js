const express = require("express");
const {
  createBloodBank,
  getBloodBanks,
  getBloodBanksMap,
  getBloodBankById,
  updateBloodBank,
  createInventory,
  getInventory,
  updateInventory,
  getExpiringInventory,
  searchAvailableBlood
} = require("../controllers/bloodBankController");
const { protect, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// Public discovery endpoints
router.get("/", getBloodBanks);
router.get("/map", getBloodBanksMap);
router.get("/search", searchAvailableBlood);
router.get("/search/available", searchAvailableBlood);
router.get("/inventory", getInventory);
router.get("/inventory/expiring", getExpiringInventory);

// Protected blood bank facility registration
router.post("/", protect, requireRole("bloodbank", "admin"), createBloodBank);

// Protected inventory modifications
router.post("/inventory", protect, requireRole("bloodbank", "admin"), createInventory);
router.put("/inventory/:id", protect, requireRole("bloodbank", "admin"), updateInventory);

// Parameterized route should be last
router.get("/:id", getBloodBankById);
router.put("/:id", protect, requireRole("bloodbank", "admin"), updateBloodBank);

module.exports = router;

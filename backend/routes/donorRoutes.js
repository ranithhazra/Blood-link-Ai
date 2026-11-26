const express = require("express");
const {
  createDonor,
  getDonors,
  getDonorRankings,
  getMyDonorProfile,
  getDonorById,
  updateDonor,
  updateDonorAvailability,
  deleteDonor
} = require("../controllers/donorController");
const { protect, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// Public registration & discovery
router.post("/", createDonor);
router.post("/register", createDonor); // Compatibility alias
router.get("/", getDonors);
router.get("/rankings", protect, getDonorRankings);
router.get("/profile", protect, getMyDonorProfile); // Authenticated donor profile
router.get("/:id", getDonorById);

// Protected donor profile management
router.put("/:id", protect, updateDonor);
router.put("/:id/availability", protect, updateDonorAvailability);
router.delete("/:id", protect, requireRole("admin", "donor"), deleteDonor);

module.exports = router;

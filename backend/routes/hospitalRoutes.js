const express = require("express");
const {
  createHospital,
  getHospitals,
  getHospitalById,
  updateHospital,
  createHospitalRequest,
  getHospitalRequests
} = require("../controllers/hospitalController");
const { protect, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// Public hospital discovery & lookup
router.get("/", getHospitals);
router.get("/:id", getHospitalById);
router.get("/:id/requests", getHospitalRequests);

// Protected hospital operations (hospital or admin)
router.post("/", protect, requireRole("hospital", "admin"), createHospital);
router.post("/request", protect, requireRole("hospital", "admin"), createHospitalRequest);
router.put("/:id", protect, requireRole("hospital", "admin"), updateHospital);

module.exports = router;

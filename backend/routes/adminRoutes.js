const express = require("express");
const { protect, requireRole } = require("../middleware/authMiddleware");
const { getOverview, getUsers, getDonorRegistry, updateVerification, updateDonorScreening } = require("../controllers/adminController");

const router = express.Router();
router.use(protect, requireRole("admin"));
router.get("/overview", getOverview);
router.get("/users", getUsers);
router.get("/donors", getDonorRegistry);
router.patch("/users/:id/verification", updateVerification);
router.patch("/donors/:id/screening", updateDonorScreening);
module.exports = router;

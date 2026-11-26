const express = require("express");
const { protect, requireRole } = require("../middleware/authMiddleware");
const { createOffer, getOffers, updateOfferStatus, createAppointment, getAppointments, getCamps, createCamp } = require("../controllers/coordinationController");

const router = express.Router();
router.get("/camps", getCamps);
router.post("/camps", protect, requireRole("bloodbank", "admin"), createCamp);
router.post("/appointments", protect, requireRole("donor"), createAppointment);
router.get("/appointments", protect, getAppointments);
router.post("/requests/:requestId/offers", protect, requireRole("bloodbank"), createOffer);
router.get("/offers", protect, getOffers);
router.patch("/offers/:id", protect, requireRole("hospital", "bloodbank", "admin"), updateOfferStatus);
module.exports = router;

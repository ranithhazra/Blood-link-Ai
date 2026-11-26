const express = require("express");
const { geocodeIndianLocation } = require("../controllers/locationController");

const router = express.Router();

router.get("/geocode", geocodeIndianLocation);

module.exports = router;

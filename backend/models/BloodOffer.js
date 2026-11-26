const mongoose = require("mongoose");

const bloodOfferSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: "EmergencyRequest", required: true },
  bloodBankId: { type: mongoose.Schema.Types.ObjectId, ref: "BloodBank", required: true },
  inventoryId: { type: mongoose.Schema.Types.ObjectId, ref: "BloodInventory", required: true },
  units: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ["OFFERED", "ACCEPTED", "REJECTED", "DISPATCHED", "RECEIVED", "CANCELLED"], default: "OFFERED" },
  dispatchContact: { type: String, trim: true, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("BloodOffer", bloodOfferSchema);

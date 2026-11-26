const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: "Donor", required: true },
  bloodBankId: { type: mongoose.Schema.Types.ObjectId, ref: "BloodBank", required: true },
  scheduledFor: { type: Date, required: true },
  status: { type: String, enum: ["REQUESTED", "CONFIRMED", "CANCELLED", "COMPLETED"], default: "REQUESTED" },
  notes: { type: String, trim: true, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Appointment", appointmentSchema);

const mongoose = require("mongoose");

const donationCampSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  location: { lat: { type: Number, required: true }, lng: { type: Number, required: true } },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  bloodBankId: { type: mongoose.Schema.Types.ObjectId, ref: "BloodBank", required: true },
  capacity: { type: Number, min: 1, default: 25 }
}, { timestamps: true });

module.exports = mongoose.model("DonationCamp", donationCampSchema);

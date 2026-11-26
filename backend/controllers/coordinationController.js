const BloodOffer = require("../models/BloodOffer");
const BloodInventory = require("../models/BloodInventory");
const EmergencyRequest = require("../models/EmergencyRequest");
const Appointment = require("../models/Appointment");
const DonationCamp = require("../models/DonationCamp");
const { recordAudit } = require("../services/auditService");

const createOffer = async (req, res, next) => {
  try {
    const { inventoryId, units, dispatchContact = "" } = req.body;
    const request = await EmergencyRequest.findById(req.params.requestId);
    const inventory = await BloodInventory.findById(inventoryId);
    if (!request || !inventory) return res.status(404).json({ success: false, message: "Request or inventory record not found" });
    if (inventory.bloodBankId.toString() !== req.user.bloodBankProfileId?.toString()) return res.status(403).json({ success: false, message: "Inventory does not belong to your blood bank" });
    if (!Number.isInteger(units) || units < 1 || inventory.units < units) return res.status(400).json({ success: false, message: "Insufficient available inventory" });
    inventory.units -= units;
    await inventory.save();
    const offer = await BloodOffer.create({ requestId: request._id, bloodBankId: inventory.bloodBankId, inventoryId, units, dispatchContact });
    await recordAudit(req.user._id, "STOCK_RESERVED", "BloodOffer", offer._id, { units: inventory.units + units }, { units: inventory.units, offerStatus: offer.status });
    res.status(201).json({ success: true, offer });
  } catch (error) { next(error); }
};

const getOffers = async (req, res, next) => {
  try {
    const query = req.query.requestId ? { requestId: req.query.requestId } : req.user.role === "bloodbank" ? { bloodBankId: req.user.bloodBankProfileId } : {};
    const offers = await BloodOffer.find(query).populate("requestId").populate("bloodBankId", "name phone").sort({ createdAt: -1 });
    res.json({ success: true, offers });
  } catch (error) { next(error); }
};

const updateOfferStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["ACCEPTED", "REJECTED", "DISPATCHED", "RECEIVED", "CANCELLED"].includes(status)) return res.status(400).json({ success: false, message: "Invalid offer status" });
    const offer = await BloodOffer.findById(req.params.id);
    if (!offer) return res.status(404).json({ success: false, message: "Offer not found" });
    const request = await EmergencyRequest.findById(offer.requestId);
    const isRequestOwner = request?.hospitalId?.toString() === req.user.hospitalProfileId?.toString() || request?.hospitalName === req.user.name;
    const isOfferOwner = offer.bloodBankId.toString() === req.user.bloodBankProfileId?.toString();
    if (req.user.role !== "admin" && !isRequestOwner && !isOfferOwner) return res.status(403).json({ success: false, message: "You cannot update this offer" });
    if (req.user.role === "hospital" && !["ACCEPTED", "REJECTED"].includes(status)) return res.status(403).json({ success: false, message: "Hospitals can only accept or decline offers" });
    if (req.user.role === "bloodbank" && !["DISPATCHED", "CANCELLED"].includes(status)) return res.status(403).json({ success: false, message: "Blood banks can only dispatch or cancel their offers" });
    if (["REJECTED", "CANCELLED"].includes(status) && offer.status === "OFFERED") {
      await BloodInventory.findByIdAndUpdate(offer.inventoryId, { $inc: { units: offer.units } });
    }
    offer.status = status;
    await offer.save();
    await recordAudit(req.user._id, "OFFER_STATUS_UPDATED", "BloodOffer", offer._id, null, { status });
    res.json({ success: true, offer });
  } catch (error) { next(error); }
};

const createAppointment = async (req, res, next) => {
  try {
    if (!req.user.donorProfileId) return res.status(403).json({ success: false, message: "A donor profile is required" });
    const { bloodBankId, scheduledFor, notes = "" } = req.body;
    if (!bloodBankId || !scheduledFor || Number.isNaN(Date.parse(scheduledFor))) return res.status(400).json({ success: false, message: "Blood bank and a valid appointment time are required" });
    const appointment = await Appointment.create({ donorId: req.user.donorProfileId, bloodBankId, scheduledFor, notes });
    await recordAudit(req.user._id, "APPOINTMENT_REQUESTED", "Appointment", appointment._id, null, appointment.toObject());
    res.status(201).json({ success: true, appointment });
  } catch (error) { next(error); }
};

const getAppointments = async (req, res, next) => {
  try {
    const query = req.user.role === "donor" ? { donorId: req.user.donorProfileId } : req.user.role === "bloodbank" ? { bloodBankId: req.user.bloodBankProfileId } : {};
    const appointments = await Appointment.find(query).populate("bloodBankId", "name address phone").populate("donorId", "name phone bloodGroup").sort({ scheduledFor: 1 });
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
};

const getCamps = async (req, res, next) => { try { res.json({ success: true, camps: await DonationCamp.find({ startsAt: { $gte: new Date() } }).populate("bloodBankId", "name phone").sort({ startsAt: 1 }) }); } catch (error) { next(error); } };
const createCamp = async (req, res, next) => { try { const camp = await DonationCamp.create({ ...req.body, bloodBankId: req.user.bloodBankProfileId }); await recordAudit(req.user._id, "CAMP_CREATED", "DonationCamp", camp._id, null, camp.toObject()); res.status(201).json({ success: true, camp }); } catch (error) { next(error); } };

module.exports = { createOffer, getOffers, updateOfferStatus, createAppointment, getAppointments, getCamps, createCamp };

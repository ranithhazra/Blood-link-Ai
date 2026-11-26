const User = require("../models/User");
const Donor = require("../models/Donor");
const AuditLog = require("../models/AuditLog");
const { recordAudit } = require("../services/auditService");

const getOverview = async (req, res, next) => {
  try {
    const [users, pendingUsers, donors, auditEvents] = await Promise.all([
      User.countDocuments(), User.countDocuments({ verificationStatus: "PENDING" }),
      Donor.countDocuments(), AuditLog.find().sort({ createdAt: -1 }).limit(25).populate("actorId", "name role")
    ]);
    res.json({ success: true, overview: { users, pendingUsers, donors }, auditEvents });
  } catch (error) { next(error); }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) { next(error); }
};

// Administrators can inspect the operational donor registry. This endpoint is
// intentionally not public because it contains donor contact information.
const getDonorRegistry = async (req, res, next) => {
  try {
    const [donors, users] = await Promise.all([
      Donor.find().sort({ createdAt: -1 }),
      User.find({ role: "donor" }).select("donorProfileId verificationStatus email")
    ]);
    const userByDonorId = new Map(
      users
        .filter((user) => user.donorProfileId)
        .map((user) => [String(user.donorProfileId), user])
    );

    const records = donors.map((donor) => {
      const user = userByDonorId.get(String(donor._id));
      const eligibleNow = Boolean(donor.eligible && donor.available && donor.screeningStatus !== "DEFERRED");
      return {
        id: donor._id,
        name: donor.name,
        bloodGroup: donor.bloodGroup,
        phone: donor.phone,
        address: donor.address,
        location: donor.location,
        available: donor.available,
        eligible: donor.eligible,
        eligibleNow,
        readyForMatching: eligibleNow && user?.verificationStatus === "VERIFIED",
        screeningStatus: donor.screeningStatus,
        donationCount: donor.donationCount,
        lastDonationDate: donor.lastDonationDate,
        verificationStatus: user?.verificationStatus || "PENDING",
        registeredAt: donor.createdAt
      };
    });

    res.json({
      success: true,
      count: records.length,
      eligibleCount: records.filter((record) => record.eligibleNow).length,
      donors: records
    });
  } catch (error) { next(error); }
};

const updateVerification = async (req, res, next) => {
  try {
    const { verificationStatus } = req.body;
    if (!["PENDING", "VERIFIED", "BLOCKED"].includes(verificationStatus)) {
      return res.status(400).json({ success: false, message: "Invalid verification status" });
    }
    const before = await User.findById(req.params.id).select("verificationStatus");
    const user = await User.findByIdAndUpdate(req.params.id, { verificationStatus }, { new: true }).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    await recordAudit(req.user._id, "VERIFICATION_UPDATED", "User", user._id, before, { verificationStatus });
    res.json({ success: true, user });
  } catch (error) { next(error); }
};

const updateDonorScreening = async (req, res, next) => {
  try {
    const { screeningStatus, deferredUntil } = req.body;
    if (!["PENDING", "CLEARED", "DEFERRED"].includes(screeningStatus)) {
      return res.status(400).json({ success: false, message: "Invalid screening status" });
    }
    const donor = await Donor.findByIdAndUpdate(req.params.id, { screeningStatus, deferredUntil: screeningStatus === "DEFERRED" ? deferredUntil || null : null }, { new: true });
    if (!donor) return res.status(404).json({ success: false, message: "Donor not found" });
    await recordAudit(req.user._id, "DONOR_SCREENING_UPDATED", "Donor", donor._id, null, { screeningStatus, deferredUntil: donor.deferredUntil });
    res.json({ success: true, donor });
  } catch (error) { next(error); }
};

module.exports = { getOverview, getUsers, getDonorRegistry, updateVerification, updateDonorScreening };

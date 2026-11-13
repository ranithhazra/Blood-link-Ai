const dotenv = require("dotenv");
const path = require("path");

// Load backend .env
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const { connectDB } = require("../config/db");

const Donor = require("../models/Donor");
const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");
const Hospital = require("../models/Hospital");
const EmergencyRequest = require("../models/EmergencyRequest");
const User = require("../models/User");

const bloodBanksData = require("./bloodBanks");
const inventoryData = require("./inventory");
const donorsData = require("./donors");

const seedData = async () => {
  // Production Safeguard: Never overwrite production database
  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_PRODUCTION_SEED) {
    console.error("[CRITICAL] Seed script cannot run in production mode without ALLOW_PRODUCTION_SEED=true. Aborting.");
    process.exit(1);
  }

  try {
    const conn = await connectDB();
    if (!conn) {
      console.error("[SEED ERROR] Database connection is not available. Please verify MONGO_URI in backend/.env.");
      process.exit(1);
    }

    console.log("Clearing existing development database collections...");
    await User.deleteMany();
    await Donor.deleteMany();
    await BloodBank.deleteMany();
    await BloodInventory.deleteMany();
    await Hospital.deleteMany();
    await EmergencyRequest.deleteMany();

    console.log("Seeding Blood Banks from seed/bloodBanks.js...");
    const bloodBanks = await BloodBank.insertMany(bloodBanksData);

    console.log("Seeding Inventory from seed/inventory.js...");
    const inventoryWithBanks = inventoryData.map((item, index) => ({
      ...item,
      bloodBankId: bloodBanks[index % bloodBanks.length]._id
    }));
    const inventory = await BloodInventory.insertMany(inventoryWithBanks);

    console.log("Seeding Donors from seed/donors.js...");
    const donors = await Donor.insertMany(donorsData);

    console.log("Seeding Sample Hospitals...");
    const hospitals = await Hospital.insertMany([
      {
        name: "Medical College Hospital",
        address: "88 College Street, Kolkata 700073",
        phone: "03322551538",
        email: "emergency@mchk.edu.in",
        location: { lat: 22.5746, lng: 88.3639 }
      },
      {
        name: "Apollo Gleneagles Hospital",
        address: "58 Canal Circular Road, Kolkata 700054",
        phone: "03323202122",
        email: "emergency@apollogleneagles.in",
        location: { lat: 22.577, lng: 88.397 }
      }
    ]);

    console.log("Seeding Demo Users for all roles (passwords hashed with bcrypt)...");
    
    // 1. Donor Demo Account
    const donorUser = await User.create({
      name: donors[0].name,
      email: "donor.demo@bloodlink.org",
      password: "Password123!",
      role: "donor",
      phone: donors[0].phone || "9830011223",
      donorProfileId: donors[0]._id
    });

    // 2. Hospital Demo Account
    const hospitalUser = await User.create({
      name: hospitals[0].name,
      email: "hospital.demo@bloodlink.org",
      password: "Password123!",
      role: "hospital",
      phone: hospitals[0].phone || "03322551538",
      hospitalProfileId: hospitals[0]._id
    });
    hospitals[0].userId = hospitalUser._id;
    await hospitals[0].save();

    // 3. Blood Bank Demo Account
    const bloodBankUser = await User.create({
      name: bloodBanks[0].name,
      email: "bloodbank.demo@bloodlink.org",
      password: "Password123!",
      role: "bloodbank",
      phone: bloodBanks[0].phone || "03322003344",
      bloodBankProfileId: bloodBanks[0]._id
    });

    // 4. Admin Demo Account
    const adminUser = await User.create({
      name: "System Administrator",
      email: "admin.demo@bloodlink.org",
      password: "Password123!",
      role: "admin",
      phone: "9999999999"
    });

    console.log("Seeding Sample Emergency Requests & Donation History...");

    // Historical fulfilled request
    const fulfilledDate = new Date(Date.now() - 95 * 24 * 60 * 60 * 1000);
    const fulfilledRequest = await EmergencyRequest.create({
      hospitalName: hospitals[0].name,
      hospitalPhone: hospitals[0].phone,
      bloodGroup: donors[0].bloodGroup || "O+",
      component: "WHOLE_BLOOD",
      unitsRequired: 1,
      location: hospitals[0].location,
      urgency: "URGENT",
      status: "FULFILLED",
      matchedDonorId: donors[0]._id,
      matchedAt: fulfilledDate,
      fulfilledAt: fulfilledDate
    });

    // Attach historical record to donor[0]
    donors[0].donationCount = 1;
    donors[0].donationHistory = [
      {
        requestId: fulfilledRequest._id,
        date: fulfilledDate,
        bloodGroup: donors[0].bloodGroup || "O+",
        component: "WHOLE_BLOOD",
        hospitalName: hospitals[0].name
      }
    ];
    donors[0].lastDonationDate = fulfilledDate;
    donors[0].eligible = true;
    donors[0].available = true;
    await donors[0].save();

    // Active OPEN emergency request (Apollo Gleneagles needing Platelets)
    const openRequest = await EmergencyRequest.create({
      hospitalName: hospitals[1].name,
      hospitalPhone: hospitals[1].phone,
      bloodGroup: "O+",
      component: "PLATELETS",
      unitsRequired: 2,
      location: hospitals[1].location,
      urgency: "CRITICAL",
      status: "OPEN",
      notifiedDonorIds: [donors[0]._id]
    });

    // Active MATCHED emergency request (Medical College Hospital)
    const matchedRequest = await EmergencyRequest.create({
      hospitalName: hospitals[0].name,
      hospitalPhone: hospitals[0].phone,
      bloodGroup: "A+",
      component: "WHOLE_BLOOD",
      unitsRequired: 1,
      location: hospitals[0].location,
      urgency: "URGENT",
      status: "DONOR_MATCHED",
      matchedDonorId: donors[1]._id,
      matchedAt: new Date()
    });

    console.log("\n==============================================");
    console.log("  BLOODLINK SEED COMPLETED SUCCESSFULLY");
    console.log("==============================================");
    console.log(`- Blood Banks created: ${bloodBanks.length}`);
    console.log(`- Inventory records created: ${inventory.length}`);
    console.log(`- Donors created: ${donors.length}`);
    console.log(`- Hospitals created: ${hospitals.length}`);
    console.log(`- Emergency Requests created: 3 (OPEN, DONOR_MATCHED, FULFILLED)`);
    console.log(`- Demo Users created: 4 (donor, hospital, bloodbank, admin)`);
    console.log("----------------------------------------------");
    console.log("  Demo Credentials:");
    console.log("  - Donor:      donor.demo@bloodlink.org / Password123!");
    console.log("  - Hospital:   hospital.demo@bloodlink.org / Password123!");
    console.log("  - Blood Bank: bloodbank.demo@bloodlink.org / Password123!");
    console.log("  - Admin:      admin.demo@bloodlink.org / Password123!");
    console.log("==============================================\n");

    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedData();
}

module.exports = seedData;

const path = require('path');
const { Readable } = require('stream');

// Load environment from backend/.env
require('dotenv').config({ path: path.join(__dirname, '.env') });

const mongoose = require('mongoose');
const { configureDns, connectDB } = require('./config/db');

// Ensure DNS is configured before requiring server or connecting
configureDns();

const { app } = require('./server');

class MockRequest extends Readable {
  constructor(method, url, body = null, headers = {}) {
    super();
    this.method = method;
    this.url = url;
    this.originalUrl = url;
    this.headers = Object.assign({
      'content-type': 'application/json',
      'accept': 'application/json'
    }, headers);
    this.query = {};
    if (url.includes('?')) {
      const params = new URLSearchParams(url.split('?')[1]);
      params.forEach((v, k) => { this.query[k] = v; });
    }
    if (body) {
      const raw = typeof body === 'string' ? body : JSON.stringify(body);
      this.headers['content-length'] = Buffer.byteLength(raw);
      this.push(Buffer.from(raw));
    }
    this.push(null);
  }
  _read() {}
  get(h) { return this.headers[h.toLowerCase()]; }
  header(h) { return this.get(h); }
}

function mockResponse() {
  const res = {
    statusCode: 200,
    _headers: {},
    _body: '',
    callbacks: [],
    on(event, cb) { this.callbacks.push({ event, cb }); },
    setHeader(k, v) { this._headers[k.toLowerCase()] = v; },
    getHeader(k) { return this._headers[k.toLowerCase()]; },
    status(code) { this.statusCode = code; return this; },
    json(obj) {
      this.setHeader('content-type', 'application/json');
      this._body = JSON.stringify(obj);
      this.finish();
      return this;
    },
    send(body) {
      this._body = typeof body === 'object' ? JSON.stringify(body) : String(body);
      this.finish();
      return this;
    },
    end(chunk) {
      if (chunk) this._body += chunk;
      this.finish();
    },
    finish() {
      for (const { event, cb } of this.callbacks) {
        if (event === 'finish') cb();
      }
    }
  };
  return res;
}

function executeRoute(method, url, body = null, headers = {}) {
  return new Promise((resolve) => {
    const req = new MockRequest(method, url, body, headers);
    const res = mockResponse();
    res.on('finish', () => {
      let parsed = null;
      try { parsed = JSON.parse(res._body); } catch (_) { parsed = res._body; }
      resolve({ statusCode: res.statusCode, body: parsed });
    });
    app.handle(req, res);
  });
}

async function runComprehensiveTests() {
  console.log("==================================================================");
  console.log("  BLOODLINK FULL DATABASE & BACKEND INTEGRATION TEST SUITE");
  console.log("==================================================================\n");

  const results = [];

  // 1. Await database connection established by server or connectDB
  console.log("Waiting for database connection...");
  const conn = await connectDB();
  const isConnected = mongoose.connection.readyState === 1;
  results.push({
    test: "1. Atlas Connection (mongodb+srv:// via Custom DNS)",
    pass: isConnected,
    detail: isConnected ? `Connected to host: ${mongoose.connection.host}, DB: ${mongoose.connection.name}` : "Connection failed"
  });

  // 2. Health Endpoint
  const healthRes = await executeRoute("GET", "/api/health");
  const healthPass = healthRes.statusCode === 200 &&
                     healthRes.body.status === "HEALTHY" &&
                     healthRes.body.database?.status === "CONNECTED" &&
                     healthRes.body.database?.mode === "ATLAS";
  results.push({
    test: "2. Health Endpoint (reporting Server: RUNNING, DB: CONNECTED in ATLAS mode)",
    pass: healthPass,
    detail: `HTTP ${healthRes.statusCode} - Status: ${healthRes.body.status}, Mode: ${healthRes.body.database?.mode}, Host: ${healthRes.body.database?.host}`
  });

  // 3. User Login with Seeded Demo Account (Hospital)
  const loginRes = await executeRoute("POST", "/api/auth/login", {
    email: "hospital.demo@bloodlink.org",
    password: "Password123!"
  });
  const hospitalToken = loginRes.body?.token;
  results.push({
    test: "3. User Login with Seeded Hospital Account (hospital.demo@bloodlink.org)",
    pass: loginRes.statusCode === 200 && Boolean(hospitalToken),
    detail: `HTTP ${loginRes.statusCode}: Token issued for user '${loginRes.body?.user?.name}' (role: ${loginRes.body?.user?.role})`
  });

  // User Login with Seeded Demo Account (Donor)
  const donorLoginRes = await executeRoute("POST", "/api/auth/login", {
    email: "donor.demo@bloodlink.org",
    password: "Password123!"
  });
  const donorToken = donorLoginRes.body?.token;
  results.push({
    test: "4. User Login with Seeded Donor Account (donor.demo@bloodlink.org)",
    pass: donorLoginRes.statusCode === 200 && Boolean(donorToken),
    detail: `HTTP ${donorLoginRes.statusCode}: Token issued for user '${donorLoginRes.body?.user?.name}' (role: ${donorLoginRes.body?.user?.role})`
  });

  // 5. New User Registration
  const testEmail = `newdonor_${Date.now()}@bloodlink.org`;
  const registerRes = await executeRoute("POST", "/api/auth/register", {
    name: "Dr. Ananya Roy",
    email: testEmail,
    password: "SecurePassword123!",
    role: "donor",
    phone: "9831122334",
    bloodGroup: "O+",
    address: "Kolkata Central",
    location: { lat: 22.5726, lng: 88.3639 }
  });
  results.push({
    test: "5. User Registration against MongoDB Atlas",
    pass: registerRes.statusCode === 201 && Boolean(registerRes.body?.token),
    detail: `HTTP ${registerRes.statusCode}: Created user with ID: ${registerRes.body?.user?._id}`
  });

  // 6. Donor Database Operations (GET /api/donors)
  const donorsRes = await executeRoute("GET", "/api/donors");
  const donorsList = donorsRes.body?.donors || [];
  results.push({
    test: "6. Donor Database Operations (GET /api/donors)",
    pass: donorsRes.statusCode === 200 && donorsList.length > 0,
    detail: `HTTP ${donorsRes.statusCode}: Found ${donorsList.length} donors in MongoDB Atlas with computed eligibility`
  });

  // 7. Blood Bank & Inventory Database Operations
  const banksRes = await executeRoute("GET", "/api/blood-banks");
  const invRes = await executeRoute("GET", "/api/blood-banks/inventory");
  const banksList = banksRes.body?.bloodBanks || [];
  const invList = invRes.body?.inventory || [];
  results.push({
    test: "7. Blood Bank & Inventory Database Operations (GET /api/blood-banks & inventory)",
    pass: banksRes.statusCode === 200 && invRes.statusCode === 200 && banksList.length > 0 && invList.length > 0,
    detail: `HTTP 200: ${banksList.length} blood banks and ${invList.length} inventory units active in Atlas`
  });

  // 8. Emergency Request Creation by Hospital (POST /api/requests)
  const reqCreateRes = await executeRoute("POST", "/api/requests", {
    hospitalName: "Apollo Gleneagles Hospital",
    hospitalPhone: "03323202122",
    bloodGroup: "O+",
    component: "PLATELETS",
    unitsRequired: 2,
    urgency: "CRITICAL",
    radius: 20,
    location: { lat: 22.577, lng: 88.397 }
  }, {
    authorization: `Bearer ${hospitalToken}`
  });
  results.push({
    test: "8. Emergency Request Creation & Matching Engine (POST /api/requests)",
    pass: reqCreateRes.statusCode === 201 && Boolean(reqCreateRes.body?.request?._id),
    detail: `HTTP ${reqCreateRes.statusCode}: Emergency Request ID: ${reqCreateRes.body?.request?._id}, Nearby Eligible Donors Matched: ${reqCreateRes.body?.matchedDonors?.length}`
  });

  // 9. Unauthorized Access on Protected Route (Missing Token)
  const unauthRes = await executeRoute("POST", "/api/blood-banks/inventory", {
    bloodBankId: banksList[0]?._id,
    bloodGroup: "O+",
    component: "PLATELETS",
    units: 10
  });
  results.push({
    test: "9. Security: Unauthenticated mutation blocked (POST /api/blood-banks/inventory -> 401)",
    pass: unauthRes.statusCode === 401,
    detail: `HTTP ${unauthRes.statusCode}: ${unauthRes.body?.message}`
  });

  // 10. Role-based Access Control: Donor token accessing Hospital Route
  const rbacRes = await executeRoute("POST", "/api/requests", {
    hospitalName: "Unauthorized Request",
    bloodGroup: "O+",
    component: "WHOLE_BLOOD",
    unitsRequired: 1,
    location: { lat: 22.57, lng: 88.36 }
  }, {
    authorization: `Bearer ${donorToken}`
  });
  results.push({
    test: "10. Security: Role Authorization (Donor barred from Hospital request endpoint -> 403)",
    pass: rbacRes.statusCode === 403,
    detail: `HTTP ${rbacRes.statusCode}: ${rbacRes.body?.message}`
  });

  // 11. Disconnected Database Fast-Fail (simulated offline)
  await mongoose.disconnect();
  const start = Date.now();
  const disconnectedRes = await executeRoute("GET", "/api/donors");
  const elapsed = Date.now() - start;
  results.push({
    test: "11. Database Disconnection Fast-Fail (GET /api/donors -> 503 without hang)",
    pass: disconnectedRes.statusCode === 503 && disconnectedRes.body?.code === "DATABASE_UNAVAILABLE" && elapsed < 500,
    detail: `HTTP ${disconnectedRes.statusCode} in ${elapsed}ms: ${disconnectedRes.body?.message} (Code: ${disconnectedRes.body?.code})`
  });

  console.log("\n=================== TEST RESULTS SUMMARY ===================");
  let passCount = 0;
  results.forEach((r) => {
    const symbol = r.pass ? "✅ PASS" : "❌ FAIL";
    if (r.pass) passCount++;
    console.log(`${r.test}`);
    console.log(`   -> [${symbol}] ${r.detail}\n`);
  });

  console.log(`Final Result: ${passCount} / ${results.length} tests passed.\n`);
  process.exit(passCount === results.length ? 0 : 1);
}

runComprehensiveTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});


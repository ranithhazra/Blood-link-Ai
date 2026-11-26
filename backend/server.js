const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const { connectDB, getDatabaseConfig } = require("./config/db");
const initSocketHandler = require("./socket/socketHandler");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const { checkDbConnection, getDbStateText } = require("./middleware/dbCheckMiddleware");

const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

// Startup validation for security
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim() === "") {
  if (process.env.NODE_ENV === "production") {
    console.error("[SECURITY CRITICAL] JWT_SECRET is not configured. Server cannot start in production.");
    process.exit(1);
  } else {
    console.warn("[SECURITY WARNING] JWT_SECRET is not configured in backend/.env. Authentication features will be disabled or fail.");
  }
}

connectDB();

const app = express();
const server = http.createServer(app);

// Supported client origins
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  "http://localhost:3000",
  "http://localhost:5173"
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. curl, tests, mobile) or matching origins
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    // In development allow any localhost
    if (process.env.NODE_ENV !== "production" && origin.includes("localhost")) {
      return callback(null, true);
    }
    callback(null, true);
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  credentials: true
};

const io = new Server(server, {
  cors: corsOptions
});

initSocketHandler(io);
app.set("io", io);

app.use(cors(corsOptions));
app.use(express.json());

// Public health and root routes (no database dependency)
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "BloodLink Emergency Coordination API is running",
    version: "1.0.0",
    timestamp: new Date()
  });
});

app.get("/api/health", (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  const dbConfig = getDatabaseConfig();

  res.json({
    success: true,
    status: isDbConnected ? "HEALTHY" : "DEGRADED",
    server: {
      status: "RUNNING",
      uptime: process.uptime(),
      port: PORT,
      environment: process.env.NODE_ENV || "development"
    },
    database: {
      status: isDbConnected ? "CONNECTED" : "DISCONNECTED",
      mode: dbConfig.mode,
      state: getDbStateText(mongoose.connection.readyState),
      host: isDbConnected ? mongoose.connection.host : null
    },
    timestamp: new Date()
  });
});

// Import route handlers
const authRoutes = require("./routes/authRoutes");
const donorRoutes = require("./routes/donorRoutes");
const hospitalRoutes = require("./routes/hospitalRoutes");
const bloodBankRoutes = require("./routes/bloodBankRoutes");
const requestRoutes = require("./routes/requestRoutes");
const adminRoutes = require("./routes/adminRoutes");
const coordinationRoutes = require("./routes/coordinationRoutes");
const locationRoutes = require("./routes/locationRoutes");
const bloodBankController = require("./controllers/bloodBankController");

// Database-dependent API routes with fast-fail connection check
app.use("/api/auth", checkDbConnection, authRoutes);
app.use("/api/donors", checkDbConnection, donorRoutes);
app.use("/api/hospitals", checkDbConnection, hospitalRoutes);
app.use("/api/blood-banks", checkDbConnection, bloodBankRoutes);
app.use("/api/requests", checkDbConnection, requestRoutes);
app.use("/api/admin", checkDbConnection, adminRoutes);
app.use("/api/coordination", checkDbConnection, coordinationRoutes);
// Geocoding has no database dependency; it helps users choose the centre of a nearby search.
app.use("/api/locations", locationRoutes);

const inventoryRouter = express.Router();
inventoryRouter.get("/", bloodBankController.getInventory);
inventoryRouter.get("/:id", (req, res, next) => {
  req.query.bloodBankId = req.params.id;
  return bloodBankController.getInventory(req, res, next);
});
inventoryRouter.put("/:id", bloodBankController.updateInventory);

app.use("/api/inventory", checkDbConnection, inventoryRouter);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Global process error handlers
process.on("unhandledRejection", (reason, promise) => {
  console.error("[BloodLink] Unhandled Promise Rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("[BloodLink] Uncaught Exception:", error);
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`[BloodLink] Server running on port ${PORT}`);
  });
}

module.exports = { app, server };

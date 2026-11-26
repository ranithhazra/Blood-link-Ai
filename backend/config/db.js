const mongoose = require("mongoose");
const dns = require("dns");

/**
 * Configure Node.js DNS resolution with reliable public DNS servers.
 * Resolves querySrv ECONNREFUSED on Windows where local/loopback DNS (127.0.0.1)
 * fails or refuses to resolve SRV records for MongoDB Atlas.
 */
const configureDns = () => {
  try {
    dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1", "1.0.0.1"]);
  } catch (err) {
    console.warn("[DNS Warning] Could not set custom DNS servers:", err.message);
  }
};

// Disable Mongoose operation buffering globally so queries fail fast with clear errors
// when disconnected rather than hanging for 10 seconds before timing out
mongoose.set("bufferCommands", false);

/**
 * Safely masks database credentials in connection strings for logging
 */
const maskMongoUri = (uri) => {
  if (!uri || typeof uri !== "string") return "";
  return uri.replace(/\/\/([^:]+):([^@]+)@/, "//$1:****@");
};

/**
 * Strips accidental template brackets `<...>` from connection strings
 */
const sanitizeMongoUri = (uri) => {
  if (!uri || typeof uri !== "string") return "";
  return uri.replace(/<([^>]+)>/g, "$1").trim();
};

/**
 * Resolves the active connection URI and mode based on environment variables.
 * Modes: 'atlas' | 'local'
 */
const getDatabaseConfig = () => {
  const mode = (process.env.DATABASE_MODE || "").toLowerCase().trim();

  let selectedMode = "ATLAS";
  let uri = "";

  if (mode === "local") {
    selectedMode = "LOCAL";
    uri = process.env.LOCAL_MONGO_URI || "mongodb://127.0.0.1:27017/bloodlink";
  } else if (mode === "atlas") {
    selectedMode = "ATLAS";
    // Prefer ATLAS_URI, fallback to MONGO_URI, then STANDARD_ATLAS_URI
    uri = process.env.ATLAS_URI || process.env.MONGO_URI || process.env.STANDARD_ATLAS_URI || "";
  } else {
    // Mode not explicitly set; auto-detect based on MONGO_URI
    uri = process.env.MONGO_URI || process.env.ATLAS_URI || "";
    if (uri.includes("mongodb+srv://") || uri.includes(".mongodb.net")) {
      selectedMode = "ATLAS";
    } else if (uri) {
      selectedMode = "LOCAL";
    } else {
      selectedMode = "NONE";
    }
  }

  uri = sanitizeMongoUri(uri);
  return { mode: selectedMode, uri };
};

/**
 * Connection settings shared by the primary Atlas connection and its
 * direct-replica-set fallback. `dbName` keeps an Atlas URI without a path
 * pointed at the BloodLink database instead of MongoDB's default `test` DB.
 */
const getMongooseOptions = () => ({
  dbName: process.env.MONGO_DB_NAME || "bloodlink",
  serverSelectionTimeoutMS: 6000,
  connectTimeoutMS: 10000
});

let isConnecting = false;

const connectDB = async (retryCount = 0) => {
  // If already connected, return existing connection
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // If connection is in progress, await it
  if (mongoose.connection.readyState === 2) {
    try {
      await mongoose.connection.asPromise();
      return mongoose.connection;
    } catch (_) {
      // In-flight connection failed; proceed to new attempt
    }
  }

  const { mode, uri } = getDatabaseConfig();

  console.log(`[Database Architecture] Selected Mode: ${mode}`);

  if (!uri) {
    console.warn(
      `[MongoDB] Notice: No connection URI configured for mode '${mode}'. Database is running in offline mode.\n` +
      "          Configure ATLAS_URI or MONGO_URI in backend/.env to connect."
    );
    return null;
  }

  // If connecting to Atlas or using an SRV connection string, configure public DNS first
  if (mode === "ATLAS" || uri.startsWith("mongodb+srv://")) {
    configureDns();
  }

  console.log(`[MongoDB] Attempting connection in [${mode}] mode: ${maskMongoUri(uri)}`);

  try {
    const conn = await mongoose.connect(uri, getMongooseOptions());

    console.log(`[MongoDB] Connected successfully in [${mode}] mode to host: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection failed in [${mode}] mode: ${error.message}`);

    // If SRV failed and standard connection URI is available in Atlas mode, try standard connection once
    if (mode === "ATLAS" && uri.startsWith("mongodb+srv://") && process.env.STANDARD_ATLAS_URI && retryCount === 0) {
      console.warn("[MongoDB] SRV connection failed. Attempting fallback to STANDARD_ATLAS_URI (direct replica set)...");
      const standardUri = sanitizeMongoUri(process.env.STANDARD_ATLAS_URI);
      try {
        await mongoose.disconnect();
        const conn = await mongoose.connect(standardUri, getMongooseOptions());
        console.log(`[MongoDB] Connected successfully via standard replica set to host: ${conn.connection.host}`);
        return conn;
      } catch (stdErr) {
        console.error(`[MongoDB] Standard connection fallback also failed: ${stdErr.message}`);
      }
    }

    // Server continues in offline mode gracefully
    console.warn(`[MongoDB] Continuing server in offline database mode (readyState: ${mongoose.connection.readyState})`);
    return null;
  }
};

// Lifecycle listeners
mongoose.connection.on("connected", () => {
  console.log("[MongoDB] Connection established.");
});

mongoose.connection.on("disconnected", () => {
  console.warn("[MongoDB] Connection disconnected.");
});

mongoose.connection.on("reconnected", () => {
  console.log("[MongoDB] Connection re-established.");
});

module.exports = {
  connectDB,
  configureDns,
  getDatabaseConfig,
  getMongooseOptions,
  maskMongoUri,
  sanitizeMongoUri
};

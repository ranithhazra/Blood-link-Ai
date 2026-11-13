const mongoose = require("mongoose");

const getDbStateText = (readyState) => {
  switch (readyState) {
    case 0:
      return "DISCONNECTED";
    case 1:
      return "CONNECTED";
    case 2:
      return "CONNECTING";
    case 3:
      return "DISCONNECTING";
    default:
      return "UNKNOWN";
  }
};

/**
 * Fast-fail middleware: returns HTTP 503 if the database connection is not ready (state 1).
 * Prevents Mongoose buffering delays and hanging requests.
 */
const checkDbConnection = (req, res, next) => {
  const readyState = mongoose.connection.readyState;

  if (readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: "Database service is currently unavailable. Please check MongoDB Atlas connection configuration.",
      code: "DATABASE_UNAVAILABLE",
      databaseStatus: getDbStateText(readyState)
    });
  }

  next();
};

module.exports = {
  checkDbConnection,
  getDbStateText
};


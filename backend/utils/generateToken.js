const jwt = require("jsonwebtoken");

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim() === "") {
    throw new Error(
      "JWT_SECRET is not configured. Please define JWT_SECRET in your backend environment variables."
    );
  }
  return secret.trim();
};

const generateToken = (payload, expiresIn = "7d") => {
  const secret = getJwtSecret();

  // Safe minimal payload
  const tokenData = {
    id: payload._id || payload.id,
    email: payload.email,
    role: payload.role,
    name: payload.name
  };

  return jwt.sign(tokenData, secret, { expiresIn });
};

const verifyToken = (token) => {
  const secret = getJwtSecret();
  return jwt.verify(token, secret);
};

module.exports = {
  generateToken,
  verifyToken,
  getJwtSecret
};

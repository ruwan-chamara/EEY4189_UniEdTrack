const jwt = require("jsonwebtoken");
const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");

const getJwtSecret = () =>
  process.env.JWT_SECRET || "uniedtrack-dev-jwt-secret-change-in-production";

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication token missing" });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: "Authentication token missing" });
    }

    const revoked = await RevokedToken.findOne({ token }).lean();
    if (revoked) {
      return res.status(401).json({ message: "Session has been logged out" });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.sub).lean();
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }
    if (user.status !== "Active") {
      return res
        .status(403)
        .json({ message: `Account is ${user.status}. Contact an administrator.` });
    }

    req.user = user;
    req.token = token;
    req.tokenPayload = decoded;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError" || err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    return next(err);
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "Admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  return next();
}

module.exports = {
  authenticate,
  requireAdmin,
  getJwtSecret,
};

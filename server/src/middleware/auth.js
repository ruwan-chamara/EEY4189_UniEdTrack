
// Import jsonwebtoken to create and verify authentication tokens
const jwt = require("jsonwebtoken");

// Import the User model to access user account details
const User = require("../models/User");

// Import the RevokedToken model to check logged-out tokens
const RevokedToken = require("../models/RevokedToken");


// Get the secret key used to verify JWT authentication tokens
const getJwtSecret = () =>

  // Get the secret key from environment variables
  // If it is not available, use the default development secret
  process.env.JWT_SECRET || "uniedtrack-dev-jwt-secret-change-in-production";


// Authentication middleware
// Verify whether the user has a valid authentication token
async function authenticate(req, res, next) {
  try {
    // Get the Authorization header from the incoming request
    // Use an empty string if the header is not provided
    const authHeader = req.headers.authorization || "";

    // Check whether the Authorization header starts with "Bearer "
    // This confirms that the request uses the Bearer token format
    if (!authHeader.startsWith("Bearer ")) {

      // Return 401 if the authentication token is missing
      return res.status(401).json({
        message: "Authentication token missing"
      });
    }

    // Extract the JWT token from the Authorization header
    // slice(7) removes the "Bearer " part
    // trim() removes unnecessary spaces
    const token = authHeader.slice(7).trim();

    // Check whether the extracted token is empty
    if (!token) {

      // Return 401 if no token is provided
      return res.status(401).json({
        message: "Authentication token missing"
      });
    }

    // Check whether the token has been revoked (logged out)
    // Search for the token in the RevokedToken collection
    const revoked = await RevokedToken.findOne({ token }).lean();

    // If the token exists in the revoked token collection,
    // prevent the user from accessing the system
    if (revoked) {
      return res.status(401).json({
        message: "Session has been logged out"
      });
    }

    // Verify the JWT token using the secret key
    // Decode the token and retrieve its stored information
    const decoded = jwt.verify(token, getJwtSecret());

    // Find the user in the database using the user ID stored
    // in the token's subject (sub) field
    const user = await User.findById(decoded.sub).lean();

    // Check whether the user still exists in the database
    if (!user) {

      // Return 401 if the user account no longer exists
      return res.status(401).json({
        message: "User no longer exists"
      });
    }

    // Check whether the user's account status is Active
    if (user.status !== "Active") {

      // Return 403 if the account is inactive or suspended
      // Inform the user to contact an administrator
      return res
        .status(403)
        .json({
          message: `Account is ${user.status}. Contact an administrator.`
        });
    }

    // Attach the authenticated user's details to the request object
    // Other controllers can access the user through req.user
    req.user = user;

    // Attach the verified JWT token to the request object
    req.token = token;

    // Attach the decoded token information to the request object
    req.tokenPayload = decoded;

    // Continue to the next middleware or route handler
    return next();

  } catch (err) {

    // Check whether the token has expired or is invalid
    if (
      err.name === "TokenExpiredError" ||
      err.name === "JsonWebTokenError"
    ) {

      // Return 401 if the token is invalid or expired
      return res.status(401).json({
        message: "Invalid or expired token"
      });
    }

    // Pass other errors to the error-handling middleware
    return next(err);
  }
}


// Middleware to check whether the logged-in user is an administrator
function requireAdmin(req, res, next) {

  // Check whether a user is authenticated
  // Also check whether the user's role is Admin
  if (!req.user || req.user.role !== "Admin") {

    // Return 403 if the user does not have administrator permission
    return res.status(403).json({
      message: "Admin access required"
    });
  }

  // Allow the request to continue if the user is an administrator
  return next();
}


// Export authentication middleware and JWT secret function
// These functions can be used in route files and other controllers
module.exports = {
  authenticate,
  requireAdmin,
  getJwtSecret,
};

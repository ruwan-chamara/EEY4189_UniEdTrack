const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const { getJwtSecret } = require("../middleware/auth");

// Convert a Mongoose document or plain object to a safe object without passwordHash
function sanitizeUser(userDoc) {
  const user = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete user.passwordHash;
  return user;
}

// Authenticate user credentials and issue a signed JWT
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    // Require both email and password in the request body
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Explicitly include passwordHash because it is excluded by default in the schema
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+passwordHash"
    );
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Block sign-in if the account is suspended, inactive, or otherwise not Active
    if (user.status !== "Active") {
      return res
        .status(403)
        .json({ message: `Account is ${user.status}. Access denied.` });
    }

    // Verify plaintext password against the stored bcrypt hash
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Record login timestamp before generating the session token
    user.lastLogin = new Date();
    await user.save();

    // Sign JWT containing user identifier, role, and email
    const expiresIn = process.env.JWT_EXPIRES_IN || "1d";
    const token = jwt.sign(
      { sub: user._id.toString(), role: user.role, email: user.email },
      getJwtSecret(),
      { expiresIn }
    );

    return res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

// Revoke the current JWT by storing it until its natural expiration time
async function logout(req, res, next) {
  try {
    if (req.token && req.tokenPayload?.exp) {
      await RevokedToken.updateOne(
        { token: req.token },
        {
          $set: {
            token: req.token,
            expiresAt: new Date(req.tokenPayload.exp * 1000),
          },
        },
        { upsert: true }
      );
    }

    return res.json({ message: "Logged out successfully" });
  } catch (err) {
    return next(err);
  }
}

// Return the currently authenticated user's profile
async function getMe(req, res) {
  return res.json({ user: sanitizeUser(req.user) });
}

// Update profile fields and optionally rotate the user's password
async function updateMe(req, res, next) {
  try {
    const { name, title, department, currentPassword, newPassword } = req.body;
    // Fetch user with passwordHash in case a password change is requested
    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Apply only provided profile fields
    if (name !== undefined) user.name = name;
    if (title !== undefined) user.title = title;
    if (department !== undefined) user.department = department;

    // Require and verify currentPassword before hashing and saving newPassword
    if (newPassword) {
      if (!currentPassword) {
        return res
          .status(400)
          .json({ message: "Current password is required to set a new password" });
      }
      const matches = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!matches) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      user.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    await user.save();
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  logout,
  getMe,
  updateMe,
  sanitizeUser,
};

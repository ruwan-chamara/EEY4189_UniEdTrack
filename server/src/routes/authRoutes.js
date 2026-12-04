const express = require("express");
const {
  login,
  logout,
  getMe,
  updateMe,
} = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.post("/login", login);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);
router.put("/me", authenticate, updateMe);

module.exports = router;

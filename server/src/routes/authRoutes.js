import express from "express";
const router = express.Router();
import { register, login, forgotPassword } from "../controllers/authController.js";
console.log("Auth routes loaded");

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);

module.exports = router;
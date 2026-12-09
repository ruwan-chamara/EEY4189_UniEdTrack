import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { handleError } from '../utils/handleError.js';
import { sendMail } from '../utils/mailer.js';

// Only send safe fields to the browser (never the password)
const safeUser = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role, studentId: u.studentId,
});

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }
    if (user.status !== 'Active') {
      return res.status(403).json({ message: 'This account is not active. Contact an administrator.' });
    }
    user.lastLogin = new Date();
      await user.save();

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }

    const user = await User.create({ name, email, password, role: 'student' });   // always a student
    res.status(201).json({ message: 'Registered', user: safeUser(user) });
  } catch (err) {
    handleError(err, res);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    const passwordOk = await user.matches(password);
    if (!passwordOk) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    // The token is like a wristband: the browser shows it on every later request
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, user: safeUser(user) });
  } catch (err) {
    handleError(err, res);
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const email = (req.body.email || '').toLowerCase().trim();
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'No account found for this email.' });
    }

    const newPassword = crypto.randomBytes(6).toString('base64url');
    user.password = newPassword;     // User.js hashes it automatically when saving
    await user.save();

    await sendMail(user.email, 'UniEdTrack: your new password', `Your new password is: ${newPassword}`);
    res.json({ message: 'A new password has been sent to your email.' });
  } catch (err) {
    handleError(err, res);
  }
};
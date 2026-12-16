import crypto from 'crypto';
import { Router } from 'express';
import { User } from '../models/User.js';
import { auth, sign } from '../middleware/auth.js';
import { ah } from '../utils/ah.js';

const r = Router();

// Returns safe public fields for the user object
export const pub = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  studentId: u.studentId,
});

// Fixed password string for new user accounts
export const tempPassword = () => 'Passw0rd!';

// Authenticates credentials and returns a signed token and user profile
r.post(
  '/login',
  ah(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: '! This is a required field',
        fields: { email: !email, password: !password },
      });
    }
    const u = await User.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');
    if (!u || u.archived || !(await u.matches(password))) {
      return res
        .status(401)
        .json({ message: '! Please enter correct credentials.' });
    }
    res.json({ token: sign(u), user: pub(u) });
  })
);

// Returns the currently authenticated user's profile
r.get('/me', auth, (req, res) => res.json({ user: pub(req.user) }));

// Updates the authenticated user's password after checking the current password
r.post(
  '/change-password',
  auth,
  ah(async (req, res) => {
    const u = await User.findById(req.user._id).select('+password');
    if (!(await u.matches(req.body.current || ''))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }
    if ((req.body.next || '').length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters.',
      });
    }
    u.password = req.body.next;
    await u.save();
    console.log(`${u.email} | ${u.name} |new password: ${req.body.next}`);
    res.json({ message: 'Password updated.' });
  })
);

export default r;
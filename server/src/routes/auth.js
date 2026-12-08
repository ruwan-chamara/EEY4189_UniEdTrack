import { Router } from 'express';
import { User } from '../models/index.js';
import { auth, sign } from '../middleware/auth.js';
import { ah } from '../utils/ah.js';

const r = Router();

export const pub = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  studentId: u.studentId,
});

r.post('/login', ah(async (req, res) => {
    const { email, password } = req.body;
    const u = email
      ? await User.findOne({
          email: String(email).toLowerCase().trim(),
        }).select('+password')
      : null;

    if (!u || u.archived || !password || !(await u.matches(password))) {
      return res
        .status(401)
        .json({ message: '! Please enter correct credentials.' });
    }

    res.json({ token: sign(u), user: pub(u) });
  })
);

r.get('/me', auth, (req, res) => res.json({ user: pub(req.user) }));

export default r;
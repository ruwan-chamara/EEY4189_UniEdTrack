import crypto from 'crypto';
import { User, Course, Mark } from '../models/index.js';
import { handleError } from '../utils/handleError.js';
import { sendMail } from '../utils/mailer.js';

// READ: all users, optional search
export const getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.q) {
      const safe = req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const search = new RegExp(safe, 'i');
      filter.$or = [{ name: search }, { email: search }, { studentId: search }];
    }
    res.json(await User.find(filter).sort({ createdAt: -1 }));
  } catch (err) {
    handleError(err, res);
  }
};

// CREATE: blank password means "send a random one by email"
export const createUser = async (req, res) => {
  try {
    const { name, email, role, department, status, studentId, password } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }
    if (password && password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const firstPassword = password || crypto.randomBytes(6).toString('base64url');
    const user = await User.create({
      name, email, role, department, status,
      studentId: studentId || undefined,     // empty text would clash with the unique index
      password: firstPassword,
    });

    if (!password) {
      await sendMail(user.email, 'Your UniEdTrack account',
        `Hi ${user.name},\nUsername: ${user.email}\nPassword: ${firstPassword}`);
    }
    res.status(201).json(user);
  } catch (err) {
    handleError(err, res);
  }
};

// UPDATE
export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const { name, email, role, department, status, studentId, password } = req.body;

    const isMe = String(user._id) === String(req.user._id);
    if (isMe && (role !== 'admin' || status !== 'Active')) {
      return res.status(400).json({ message: 'You cannot change your own role or status.' });
    }

    Object.assign(user, { name, email, role, department, status });
    user.studentId = studentId || undefined;
    if (password) user.password = password;      // User.js hashes it when saving

    await user.save();
    res.json(user);
  } catch (err) {
    handleError(err, res);
  }
};

// DELETE: tidy up everything that pointed at this user
export const deleteUser = async (req, res) => {
  try {
    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await Course.updateMany({}, { $pull: { students: user._id } });
    await Course.updateMany({ coordinator: user._id }, { $unset: { coordinator: 1 } });
    await Mark.deleteMany({ student: user._id });
    res.json({ ok: true });
  } catch (err) {
    handleError(err, res);
  }
};
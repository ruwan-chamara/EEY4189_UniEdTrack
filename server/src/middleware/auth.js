import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

// Guard 1: is the person logged in?
export const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.replace('Bearer ', '');

    const decoded = jwt.verify(token, process.env.JWT_SECRET);   // fails if fake or expired
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'Please log in again.' });
    }

    req.user = user;   // remember who it is for the next guard
    next();            // "go ahead"
  } catch (err) {
    res.status(401).json({ message: 'Please log in again.' });
  }
};

// Guard 2: is their role allowed?
export const allow = (...roles) => {
  return (req, res, next) => {
    if (roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403).json({ message: 'You do not have permission to do this.' });
    }
  };
};
import { Router } from 'express';
import { Course } from '../models/index.js';
import { auth } from '../middleware/auth.js';
import { ah } from '../utils/ah.js';

const r = Router();
r.use(auth);

r.get(
  '/',
  ah(async (req, res) => {
    const f =
      req.user.role === 'admin'
        ? {}
        : req.user.role === 'coordinator'
          ? { coordinator: req.user._id }
          : { students: req.user._id };

    const list = await Course.find(f)
      .populate('coordinator', 'name email')
      .sort({ code: 1 })
      .lean();

    res.json(
      list.map((c) => ({
        ...c,
        students: req.user.role === 'student' ? undefined : c.students.length,
      }))
    );
  })
);

export default r;
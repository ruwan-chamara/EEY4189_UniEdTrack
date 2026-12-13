import { Router } from 'express';
import { Issue } from '../models/Issue.js';
import { Course } from '../models/Course.js';
import { auth, allow } from '../middleware/auth.js';
import { ah, httpError } from '../utils/ah.js';

const r = Router();
r.use(auth);

// Checks whether the user is admin, course coordinator, or enrolled student for the issue's course
async function visible(user, issue) {
  if (user.role === 'admin') return true;
  const c = await Course.findById(issue.course);
  return (
    c &&
    (String(c.coordinator) === String(user._id) ||
      c.students.some((s) => String(s) === String(user._id)))
  );
}

// Lists issues visible to the current user (optionally filtered by course query)
r.get(
  '/',
  ah(async (req, res) => {
    const u = req.user;
    let f = {};
    if (u.role !== 'admin') {
      const cs = await Course.find(
        u.role === 'coordinator' ? { coordinator: u._id } : { students: u._id }
      ).select('_id');
      f = { course: { $in: cs.map((c) => c._id) } };
    }
    if (req.query.course) f.course = req.query.course;
    res.json(
      await Issue.find(f)
        .populate('student', 'name studentId')
        .populate('course', 'code name')
        .sort({ updatedAt: -1 })
    );
  })
);
import { Router } from 'express';
import { Issue, Course } from '../models/index.js';
import { auth, allow } from '../middleware/auth.js';
import { ah, httpError } from '../utils/ah.js';

const r = Router();
r.use(auth);

async function visible(user, issue) {
  if (user.role === 'admin') return true;
  const c = await Course.findById(issue.course);
  return (
    c && (String(c.coordinator) === String(user._id) || c.students.some((s) => String(s) === String(user._id)))
  );
}

r.get('/', ah(async (req, res) => {
    const u = req.user;
    let f = {};
    if (u.role !== 'admin') {
      const cs = await Course.find
      (u.role === 'coordinator' ? { coordinator: u._id } : { students: u._id }).select('_id');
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

r.post('/', allow('student'), ah(async (req, res) => {
    const { course, title, description } = req.body;
    if (!description?.trim()) {
      throw httpError(400, 'This field is required. Please describe your problem');
    }
    const c = await Course.findOne({ _id: course, students: req.user._id });
    if (!c) {
      throw httpError(400, 'Choose one of your enrolled courses.');
    }
    const issue = await Issue.create({
      student: req.user._id,
      course,
      title: title?.trim() || 'Grade concern',
      description: description.trim(),
    });
    res.status(201).json(issue);
  })
);

r.patch('/:id/status', allow('admin', 'coordinator'), ah(async (req, res) => {
    const issue = await Issue.findById(req.params.id);
    if (!issue || !(await visible(req.user, issue))) {
      throw httpError(404, 'Issue not found.');
    }
    if (!['open', 'in_review', 'resolved'].includes(req.body.status)) {
      throw httpError(400, 'Invalid status.');
    }
    issue.status = req.body.status;
    await issue.save();
    res.json(issue);
  })
);

r.post('/:id/comments', ah(async (req, res) => {
    const issue = await Issue.findById(req.params.id);
    if (!issue || !(await visible(req.user, issue))) {
      throw httpError(404, 'Issue not found.');
    }
    const { text } = req.body;
    if (!text?.trim()) {
      throw httpError(400, 'Comment cannot be empty.');
    }
    issue.comments.push({
      author: req.user._id,
      authorName: req.user.name,
      text: text.trim(),
    });
    await issue.save();
    res.status(201).json(issue);
  })
);

export default r;
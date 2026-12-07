import { Course } from '../models/Course.js';
//import { ah, httpError } from '../utils/ah.js';
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const httpError = (status, message) => { const err = new Error(message); err.status = status; return err; };

export const getCourses = ah(async (req, res) => {
  const courses = await Course.find().populate('coordinator', 'name').sort({ code: 1 });
  res.json(courses);
});

export const createCourse = ah(async (req, res) => {
  const { code, name, credits, semester, coordinator } = req.body;
  if (!code || !name) throw httpError(400, 'Course code and name are required.');
  const course = await Course.create({ code, name, credits, semester, coordinator: coordinator || undefined });
  res.status(201).json(course);
});

export const updateCourse = ah(async (req, res) => {
  const { name, credits, semester, coordinator } = req.body;
  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { name, credits, semester, coordinator: coordinator || null },
    { new: true, runValidators: true }
  );
  if (!course) throw httpError(404, 'Course not found.');
  res.json(course);
});

export const deleteCourse = ah(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) throw httpError(404, 'Course not found.');
  // await Assessment.deleteMany({ course: course._id });
  // await Mark.deleteMany({ course: course._id });
  res.json({ ok: true });
});
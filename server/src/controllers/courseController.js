import { Course, Assessment, Mark, User } from '../models/index.js';
import { handleError } from '../utils/handleError.js';

// READ: get all courses
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find().populate('coordinator', 'name').sort({ code: 1 });
    res.json(courses);
  } catch (err) {
    handleError(err, res);
  }
};

// CREATE: add a new course
export const createCourse = async (req, res) => {
  try {
    const { code, name, credits, semester, coordinator, department } = req.body;

    if (!code || !name) {
      return res.status(400).json({ message: 'Course code and name are required.' });
    }

    const course = await Course.create({
      code, name, credits, semester, department,
      coordinator: coordinator || undefined,
    });
    res.status(201).json(course);
  } catch (err) {
    handleError(err, res);
  }
};

// UPDATE: change an existing course
export const updateCourse = async (req, res) => {
  try {
    const { name, credits, semester, coordinator, department } = req.body;

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { name, credits, semester,department, coordinator: coordinator || null },
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    res.json(course);
  } catch (err) {
    handleError(err, res);
  }
};

// DELETE: remove a course and the data that belongs to it
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    await Assessment.deleteMany({ course: course._id });
    await Mark.deleteMany({ course: course._id });
    res.json({ ok: true });
  } catch (err) {
    handleError(err, res);
  }
};

// Dropdown list of coordinators
export const getCoordinators = async (req, res) => {
  try {
    const coordinators = await User.find({ role: 'coordinator' }).select('name email').sort({ name: 1 });
    res.json(coordinators);
  } catch (err) {
    handleError(err, res);
  }
};

// Students in one course
export const getCourseStudents = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('students', 'name email studentId');
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    res.json(course.students);
  } catch (err) {
    handleError(err, res);
  }
};

// Add students to a course
export const enrollStudents = async (req, res) => {
  try {
    const studentIds = req.body.studentIds || [];

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { students: { $each: studentIds } } },   // $addToSet = add, but no duplicates
      { new: true }
    );

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    res.json({ enrolled: course.students.length });
  } catch (err) {
    handleError(err, res);
  }
};

// Remove one student from a course
export const unenrollStudent = async (req, res) => {
  try {
    await Course.findByIdAndUpdate(req.params.id, { $pull: { students: req.params.studentId } });
    res.json({ ok: true });
  } catch (err) {
    handleError(err, res);
  }
};
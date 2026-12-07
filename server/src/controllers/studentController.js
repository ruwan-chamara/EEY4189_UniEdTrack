import crypto from 'crypto';
import { User, Course, Mark } from '../models/index.js';
import { handleError } from '../utils/handleError.js';
import { sendMail } from '../utils/mailer.js';

// READ: all students, with optional search
export const getStudents = async (req, res) => {
  try {
    const filter = { role: 'student' };

    if (req.query.q) {
      const search = new RegExp(req.query.q, 'i');   // 'i' = ignore capital letters
      filter.$or = [{ name: search }, { email: search }, { studentId: search }];
    }

    const students = await User.find(filter).sort({ studentId: 1 });
    res.json(students);
  } catch (err) {
    handleError(err, res);
  }
};

// CREATE: add a student with a random first password
export const createStudent = async (req, res) => {
  try {
    const { name, email, studentId, registrationNumber, year } = req.body;

    if (!name || !email || !studentId) {
      return res.status(400).json({ message: 'Name, email and student ID are required.' });
    }

    const firstPassword = crypto.randomBytes(6).toString('base64url');   // random text like "a8F3kQ2x"

    const student = await User.create({
      name, email, studentId, registrationNumber, year,
      password: firstPassword,
      role: 'student',
    });

    await sendMail(
      student.email,
      'Your UniEdTrack account',
      `Hi ${student.name},\nUsername: ${student.email}\nPassword: ${firstPassword}`
    );

    res.status(201).json(student);
  } catch (err) {
    handleError(err, res);
  }
};

// UPDATE
export const updateStudent = async (req, res) => {
  try {
    const { name, email, studentId, registrationNumber, year } = req.body;

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      { name, email, studentId, registrationNumber, year },
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.json(student);
  } catch (err) {
    handleError(err, res);
  }
};

// DELETE: also remove them from courses and delete their marks
export const deleteStudent = async (req, res) => {
  try {
    const student = await User.findOneAndDelete({ _id: req.params.id, role: 'student' });

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    await Course.updateMany({}, { $pull: { students: student._id } });
    await Mark.deleteMany({ student: student._id });
    res.json({ ok: true });
  } catch (err) {
    handleError(err, res);
  }
};
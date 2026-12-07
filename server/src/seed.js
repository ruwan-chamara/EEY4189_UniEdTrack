import 'dotenv/config';
import mongoose from 'mongoose';
import { User, Course, Issue } from './models/index.js';

await mongoose.connect(
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/uniedtrack'
);

await Promise.all([User, Course, Issue].map((m) => m.deleteMany({})));

const pw = 'Passw0rd!';

const admin = await User.create({
  name: 'Admin User',
  email: 'admin@ciu.edu',
  role: 'admin',
  password: pw,
});

const coord = await User.create({
  name: 'Course Coordinator',
  email: 'coordinator@ciu.edu',
  role: 'coordinator',
  password: pw,
});

const student = await User.create({
  name: 'Sample Student',
  email: 's2201@ciu.edu',
  role: 'student',
  password: pw,
  studentId: 's2201',
  registrationNumber: 'REG100',
  year: 2,
  lastEnrolledAt: new Date(),
});

const course = await Course.create({
  code: 'CS101',
  name: 'Introduction to Programming',
  credits: 3,
  semester: '2025-S1',
  coordinator: coord._id,
  students: [student._id],
});

await Issue.create({
  student: student._id,
  course: course._id,
  title: 'Assignment 1 total',
  description: 'I think my Assignment 1 marks were added up wrongly.',
});

console.log(
  `Seeded. Log in with admin@ciu.edu / coordinator@ciu.edu / s2201@ciu.edu — password: ${pw}`
);

await mongoose.disconnect();
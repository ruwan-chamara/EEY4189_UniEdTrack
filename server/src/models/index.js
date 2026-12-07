import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema, model } = mongoose;
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r });

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'coordinator', 'student'], required: true },
    studentId: { type: String, unique: true, sparse: true },
    registrationNumber: String,
    year: Number,
    archived: { type: Boolean, default: false },
    lastEnrolledAt: Date,
    graduatedAt: Date,
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matches = function (plain) {
  return bcrypt.compare(plain, this.password);
};

const courseSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true },
    credits: { type: Number, default: 3, min: 0.5 },
    semester: { type: String, default: '' },
    coordinator: ref('User'),
    students: [ref('User')],
  },
  { timestamps: true }
);

const issueSchema = new Schema(
  {
    student: { ...ref('User'), required: true },
    course: { ...ref('Course'), required: true },
    title: { type: String, default: 'Grade concern' },
    description: { type: String, required: true },
    status: { type: String, enum: ['open', 'in_review', 'resolved'], default: 'open' },
    comments: [
      {
        author: ref('User'),
        authorName: String,
        text: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const notificationSchema = new Schema(
  {
    user: { ...ref('User'), index: true },
    message: String,
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const User = model('User', userSchema);
export const Course = model('Course', courseSchema);
export const Issue = model('Issue', issueSchema);
export const Notification = model('Notification', notificationSchema);
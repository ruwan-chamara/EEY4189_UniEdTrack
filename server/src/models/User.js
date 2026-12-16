import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['admin', 'coordinator', 'student'], required: true },
    studentId: { type: String, unique: true, sparse: true },
    registrationNumber: String,
    year: Number,
    gpa: { type: Number, default: null },
    creditsAttempted: { type: Number, default: 0 },
    gpaWarnings: [String],
    archived: { type: Boolean, default: false },
    lastEnrolledAt: Date,
    graduatedAt: Date,
  },
  { timestamps: true }
);

// Hash password before saving when created or changed
userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

// Compare plain password against the stored hash
userSchema.methods.matches = function (plain) {
  return bcrypt.compare(plain, this.password);
};

export const User = model('User', userSchema);
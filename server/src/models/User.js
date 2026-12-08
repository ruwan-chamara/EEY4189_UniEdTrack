import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },   // select:false = hidden unless asked for
  role: { type: String, enum: ['admin', 'coordinator', 'student'], default: 'student' },
  studentId: { type: String, unique: true, sparse: true },
  registrationNumber: String,
  year: Number,
  department: { type: String, default: 'Computer Engineering' },
  status: { type: String, enum: ['Active', 'Inactive', 'Locked'], default: 'Active' },
  lastLogin: Date,
}, { timestamps: true });

// Hash the password automatically whenever it is set or changed
userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

// Used by login: compare typed password with the stored hash
userSchema.methods.matches = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Never send the password to the browser
userSchema.set('toJSON', {
  transform: (doc, ret) => { delete ret.password; return ret; },
});

export const User = mongoose.model('User', userSchema);
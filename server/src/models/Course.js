import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const courseSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
    },
    credits: {
      type: Number,
      default: 3,
      min: 1,
    },
    semester: {
      type: String,
      default: '',
    },
    coordinator: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    department: { type: String, default: 'Computer Engineering' },
    students: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

export const Course = model('Course', courseSchema);
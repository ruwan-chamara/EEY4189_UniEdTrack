import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r });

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

export const Course = model('Course', courseSchema);
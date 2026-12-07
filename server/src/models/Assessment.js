import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const assessmentSchema = new Schema({
  course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  title: { type: String, required: true },
  weight: { type: Number, required: true, min: 1, max: 100 },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

export const Assessment = model('Assessment', assessmentSchema);
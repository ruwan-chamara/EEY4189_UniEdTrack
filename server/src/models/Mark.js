import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const markSchema = new Schema({
  course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  assessment: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true },
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  published: { type: Boolean, default: false },
  publishedAt: Date,
}, { timestamps: true });
markSchema.index({ assessment: 1, student: 1 }, { unique: true });

export const Mark = model('Mark', markSchema);
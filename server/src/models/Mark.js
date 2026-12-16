import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r });

// Student score for a specific course assessment
const markSchema = new Schema(
  {
    course: { ...ref('Course'), required: true },
    assessment: { ...ref('Assessment'), required: true },
    student: { ...ref('User'), required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    published: { type: Boolean, default: false },
    publishedAt: Date,
  },
  { timestamps: true }
);

// Prevent duplicate mark entries for the same student and assessment
markSchema.index({ assessment: 1, student: 1 }, { unique: true });

export const Mark = model('Mark', markSchema);
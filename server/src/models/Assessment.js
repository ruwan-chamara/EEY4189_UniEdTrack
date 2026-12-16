import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r });

// Course assessment item and its percentage weight toward the final mark
const assessmentSchema = new Schema(
  {
    course: { ...ref('Course'), required: true },
    title: { type: String, required: true },
    weight: { type: Number, required: true, min: 1, max: 100 }, // % of final mark
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Assessment = model('Assessment', assessmentSchema);
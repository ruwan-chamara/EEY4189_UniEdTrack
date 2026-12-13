import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r });

// Student-raised course issue and discussion comments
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

export const Issue = model('Issue', issueSchema);
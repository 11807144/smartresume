import mongoose from 'mongoose';

const m = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  resumeId: mongoose.Schema.Types.ObjectId,
  score: Number,
  matched: [String],
  missing: [String],
  jobSnippet: String
}, { timestamps: true });

export default mongoose.model('Match', m);

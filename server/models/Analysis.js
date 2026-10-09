import mongoose from 'mongoose';

const s = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  resumeId: mongoose.Schema.Types.ObjectId,
  inputHash: { type: String, index: true },
  suggestions: [{
    section: String, issue: String, before: String, after: String,
    status: { type: String, default: 'new' }
  }]
}, { timestamps: true });

export default mongoose.model('Analysis', s);

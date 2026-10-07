import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  title: String,
  personal: { fullName: String, email: String, phone: String, city: String, linkedin: String },
  summary: String,
  education: [{ school: String, degree: String, start: String, end: String }],
  experience: [{ company: String, role: String, start: String, end: String, bullets: [String] }],
  skills: [String],
  languages: [{ name: String, level: String }],
  certifications: [String],
  template: { type: String, default: 'classic' }
}, { timestamps: true });

export default mongoose.model('Resume', resumeSchema);

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true, lowercase: true },
  passwordHash: { type: String, required: true },
  language: { type: String, default: 'en' }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
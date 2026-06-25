/**
 * Promote a user to teacher by email.
 * Usage: node scripts/make-teacher.mjs your@email.com
 */
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error('Usage: npm run make-teacher -- your@email.com');
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/focustudy';
const { default: User } = await import('../backend/models/User.js');

await mongoose.connect(mongoURI);

let user = await User.findOne({ email });
if (!user) {
  console.error(`No user found with email: ${email}`);
  console.error('Sign up at the app first, then run this command again.');
  await mongoose.disconnect();
  process.exit(1);
}

user.role = 'teacher';
await user.save();
console.log(`✓ ${email} is now a teacher. Log out and log back in (or click Refresh access on the teacher portal).`);

await mongoose.disconnect();

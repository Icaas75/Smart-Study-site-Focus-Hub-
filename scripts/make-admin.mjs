/**
 * Promote a user to main admin.
 * Usage: npm run make-admin -- your@email.com
 */
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error('Usage: npm run make-admin -- your@email.com');
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/focustudy';
const { default: User } = await import('../backend/models/User.js');

await mongoose.connect(mongoURI);

let user = await User.findOne({ email });
if (!user) {
  console.error(`No user found: ${email}. Sign up first.`);
  process.exit(1);
}

user.role = 'admin';
await user.save();
console.log(`✓ ${email} is now main admin. Log in → admin.html`);

await mongoose.disconnect();

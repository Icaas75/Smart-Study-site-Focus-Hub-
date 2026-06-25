/**
 * Seed (or re-seed) curriculum into MongoDB from backend/data/defaultCurriculum.js
 *
 * Usage:
 *   node scripts/seed-curriculum.mjs          # seed only if missing
 *   node scripts/seed-curriculum.mjs --force  # overwrite existing document
 */
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../backend/.env') });

const force = process.argv.includes('--force');
const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/focustudy';

const { default: Curriculum } = await import('../backend/models/Curriculum.js');
const { default: defaultCurriculum } = await import('../backend/data/defaultCurriculum.js');

await mongoose.connect(mongoURI);
console.log('Connected to MongoDB');

const existing = await Curriculum.findOne({ key: 'main' });

if (existing && !force) {
  console.log('Curriculum already exists. Use --force to overwrite.');
  await mongoose.disconnect();
  process.exit(0);
}

const data = JSON.parse(JSON.stringify(defaultCurriculum));

if (existing) {
  existing.data = data;
  existing.updatedBy = 'seed-script';
  await existing.save();
  console.log('Curriculum overwritten (--force).');
} else {
  await new Curriculum({
    key: 'main',
    data,
    updatedBy: 'seed-script'
  }).save();
  console.log('Curriculum seeded.');
}

const subjects = Object.keys(data);
const units = subjects.reduce((n, s) => n + (data[s].units?.length || 0), 0);
console.log(`Subjects: ${subjects.length}, Units: ${units}`);

await mongoose.disconnect();
process.exit(0);

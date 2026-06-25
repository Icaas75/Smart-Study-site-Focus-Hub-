import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

await mongoose.connect(process.env.MONGO_URI);
const { migrateMissingUserRoles } = await import('../lib/migrateUserRoles.js');
const n = await migrateMissingUserRoles();
const User = (await import('../models/User.js')).default;
const counts = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
console.log('Migrated:', n);
console.log('Role breakdown:', counts);
await mongoose.disconnect();

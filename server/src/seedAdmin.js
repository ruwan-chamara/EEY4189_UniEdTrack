import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from './models/index.js';

await mongoose.connect(process.env.MONGO_URI);

const email = process.env.ADMIN_EMAIL || 'admin@ciu.edu';
const password = process.env.ADMIN_PASSWORD || 'Passw0rd!';

if (await User.findOne({ email })) {
  console.log(`Admin ${email} already exists. Nothing changed.`);
} else {
  await User.create({ name: 'Admin', email, password, role: 'admin' });
  console.log(`Admin created: ${email}`);
}
await mongoose.disconnect();
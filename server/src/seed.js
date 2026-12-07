import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from './models/User.js';

await mongoose.connect(process.env.MONGO_URI);

const people = [
  { name: 'Admin', email: 'admin@ciu.edu', role: 'admin' },
  { name: 'Dr. Coordinator', email: 'coordinator@ciu.edu', role: 'coordinator' },
];

for (const p of people) {
  const exists = await User.findOne({ email: p.email });
  if (!exists) await User.create({ ...p, password: 'Passw0rd!' });
}

console.log('Done. Log in with admin@ciu.edu / Passw0rd!');
await mongoose.disconnect();
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import User from './models/User.js';

// Load environment from backend/.env before importing app.js
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const { default: app } = await import('./app.js');

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`CampusJobs Congo API running on port ${port}`);
});

connectDB().then(ensureEnvAdmin).catch((error) => {
  console.error(`MongoDB connection failed: ${error.message}`);
  console.error('API is running, but database routes will return 503 until MongoDB is reachable.');
});

async function ensureEnvAdmin() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;

  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
  const passwordHash = await User.hashPassword(process.env.ADMIN_PASSWORD);
  if (existing) {
    existing.role = 'admin';
    existing.status = 'active';
    existing.isVerified = true;
    existing.passwordHash = passwordHash;
    if (!existing.badges.includes('Administrateur')) existing.badges.push('Administrateur');
    await existing.save();
    console.log('Admin account synchronized from environment');
    return;
  }

  await User.create({
    fullName: process.env.ADMIN_NAME || 'Admin CampusJobs',
    email: process.env.ADMIN_EMAIL,
    phoneWhatsApp: process.env.ADMIN_PHONE || '+242000000000',
    city: process.env.ADMIN_CITY || 'Brazzaville',
    role: 'admin',
    passwordHash,
    badges: ['Administrateur'],
    isVerified: true
  });
  console.log('Admin account created from environment');
}

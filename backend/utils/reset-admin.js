require('../config/env');
const bcrypt = require('bcryptjs');
const { connectDatabase } = require('../config/db');
const { Admin } = require('../models');

async function main() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.');
  if (process.env.ADMIN_PASSWORD.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters.');
  await connectDatabase();
  const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const admin = await Admin.findOne({ email });
  if (!admin) throw new Error(`No admin account exists for ${email}. Run npm run admin:create first.`);
  admin.passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  admin.isActive = true;
  await admin.save();
  console.log(`Admin password reset for ${email}. Log in with ADMIN_PASSWORD from .env.`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(async () => {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState) await mongoose.disconnect();
});

require('../config/env');
const bcrypt = require('bcryptjs');
const { connectDatabase } = require('../config/db');
const { Admin } = require('../models');

async function main() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_NAME) throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in the project root .env or backend/.env first.');
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in the project root .env or backend/.env before creating an admin.');
  if (process.env.ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
  await connectDatabase();
  const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const existing = await Admin.findOne({ email });
  if (existing) { console.log('Admin already exists.'); process.exitCode = 0; return; }
  await Admin.create({ name: process.env.ADMIN_NAME, email, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: 'admin' });
  console.log(`Created admin account for ${email}.`);
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(async () => { const mongoose = require('mongoose'); if (mongoose.connection.readyState) await mongoose.disconnect(); });

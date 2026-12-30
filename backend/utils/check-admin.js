const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const rootPath = path.resolve(__dirname, '../../.env');
const backendPath = path.resolve(__dirname, '../.env');
const rootEnv = fs.existsSync(rootPath) ? dotenv.parse(fs.readFileSync(rootPath)) : {};
const backendEnv = fs.existsSync(backendPath) ? dotenv.parse(fs.readFileSync(backendPath)) : {};
const shellPassword = process.env.ADMIN_PASSWORD;
require('../config/env');
const { connectDatabase } = require('../config/db');
const { Admin } = require('../models');

async function main() {
  const activePassword = process.env.ADMIN_PASSWORD;
  console.log(`Password source: ${shellPassword ? 'process environment' : (activePassword === backendEnv.ADMIN_PASSWORD && activePassword ? 'backend/.env' : activePassword === rootEnv.ADMIN_PASSWORD && activePassword ? 'root .env' : 'unset')}`);
  console.log(`root .env ADMIN_PASSWORD: ${rootEnv.ADMIN_PASSWORD ? 'set' : 'missing'}`);
  console.log(`backend/.env ADMIN_PASSWORD: ${backendEnv.ADMIN_PASSWORD ? 'set' : 'missing'}`);
  if (!process.env.ADMIN_EMAIL || !activePassword) throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD is not configured in the effective environment.');
  await connectDatabase();
  const admin = await Admin.findOne({ email: process.env.ADMIN_EMAIL.toLowerCase().trim() }).select('+passwordHash');
  console.log(`Admin account exists in Atlas: ${admin ? 'yes' : 'no'}`);
  if (!admin) return;
  console.log(`Stored hash matches effective ADMIN_PASSWORD: ${await bcrypt.compare(activePassword, admin.passwordHash) ? 'yes' : 'no'}`);
  if (rootEnv.ADMIN_PASSWORD) console.log(`Stored hash matches root .env password: ${await bcrypt.compare(rootEnv.ADMIN_PASSWORD, admin.passwordHash) ? 'yes' : 'no'}`);
  if (backendEnv.ADMIN_PASSWORD) console.log(`Stored hash matches backend/.env password: ${await bcrypt.compare(backendEnv.ADMIN_PASSWORD, admin.passwordHash) ? 'yes' : 'no'}`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(async () => {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState) await mongoose.disconnect();
});

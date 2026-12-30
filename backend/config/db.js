const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const mongoose = require('mongoose');

async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required. Add your MongoDB Atlas connection string to the project .env or hosting environment.');
  const uri = process.env.MONGODB_URI.trim();
  if (/[<>]/.test(uri)) throw new Error('MONGODB_URI still contains template placeholders. Replace <username>, <password> and <cluster> with the values from MongoDB Atlas → Connect → Drivers; do not keep the angle brackets.');
  if (!/^mongodb(?:\+srv)?:\/\//i.test(uri)) throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://.');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected.');
}

module.exports = { connectDatabase };

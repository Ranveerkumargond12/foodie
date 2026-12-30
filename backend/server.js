require('./config/env');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { connectDatabase } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errors');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.');
const app = express();
app.disable('x-powered-by'); app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
app.use(helmet({ contentSecurityPolicy: false })); app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false }));
app.use('/api', require('./routes'));
app.get('/test-db', async (_req, res) => res.json({ ok: true, message: 'MongoDB connection successful.' }));
const dist = path.join(__dirname, '..', 'dist'); app.use(express.static(dist));
app.get('*', (req, res, next) => req.path.startsWith('/api/') ? next() : res.sendFile(path.join(dist, 'index.html')));
app.use(notFound); app.use(errorHandler);

async function start() { await connectDatabase(); const port = Number(process.env.PORT || 5000); const server = app.listen(port, () => console.log(`Foodie listening on ${port}`)); const shutdown = () => server.close(async () => { const mongoose = require('mongoose'); await mongoose.disconnect(); process.exit(0); }); process.on('SIGTERM', shutdown); process.on('SIGINT', shutdown); }
if (require.main === module) start().catch((e) => { console.error('Startup failed:', e.message); process.exit(1); });
module.exports = app;

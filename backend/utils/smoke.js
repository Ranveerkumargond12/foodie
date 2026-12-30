// Local HTTP smoke check for the built React app and Express health route.
process.env.JWT_SECRET ||= 'local-smoke-test-secret-not-for-production-123456';
const app = require('../server');
const server = app.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const [health, site] = await Promise.all([fetch(`${base}/api/health`), fetch(base)]);
    const healthBody = await health.json();
    if (!health.ok || site.status !== 200 || !healthBody.database) throw new Error('Unexpected health or frontend response.');
    console.log(`HTTP smoke passed: /api/health ${health.status} (${healthBody.database}); / ${site.status}.`);
    if (healthBody.database !== 'connected') console.log('MongoDB is not configured in the current environment; database-backed endpoints need Atlas credentials.');
  } catch (error) {
    console.error(error.message); process.exitCode = 1;
  } finally { server.close(); }
});

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const rootPath = path.resolve(__dirname, '../../.env');
const backendPath = path.resolve(__dirname, '../.env');
const rootValues = fs.existsSync(rootPath) ? dotenv.parse(fs.readFileSync(rootPath)) : {};
const backendValues = fs.existsSync(backendPath) ? dotenv.parse(fs.readFileSync(backendPath)) : {};

function usable(value) {
  return typeof value === 'string' && value.trim() !== '' && !/[<>]/.test(value);
}

// Preserve platform-provided env values. Otherwise prefer backend/.env, but
// fall back to the root .env when the backend copy is blank or a template.
for (const key of new Set([...Object.keys(rootValues), ...Object.keys(backendValues)])) {
  if (Object.prototype.hasOwnProperty.call(process.env, key)) continue;
  const backendValue = backendValues[key];
  const rootValue = rootValues[key];
  process.env[key] = usable(backendValue) ? backendValue : (usable(rootValue) ? rootValue : (backendValue ?? rootValue));
}

const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, '..');
const lastUpload = path.join(base, 'last_upload.json');
const outPath = path.join(base, 'last_upload_normalized.json');

if (!fs.existsSync(lastUpload)) {
  console.error('No last_upload.json found at', lastUpload);
  process.exit(2);
}

const data = JSON.parse(fs.readFileSync(lastUpload, 'utf8'));
const text = (data.text || '').toLowerCase();

// tokenize and normalize: keep ascii letters and apostrophes
const tokens = text
  .replace(/[\u2018\u2019\u201c\u201d]/g, "'")
  .replace(/[^a-z'\s]/g, ' ')
  .split(/\s+/)
  .map(s => s.trim())
  .filter(s => s.length >= 3);

// dedupe while keeping order
const seen = new Set();
const words = [];
for (const t of tokens) {
  if (!seen.has(t)) { seen.add(t); words.push(t); }
}

fs.writeFileSync(outPath, JSON.stringify({ words }, null, 2), 'utf8');
console.log('Wrote normalized words to', outPath, 'count =', words.length);

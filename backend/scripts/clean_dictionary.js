const fs = require('fs');
const path = require('path');

const dictPath = path.join(__dirname, '..', 'data', 'dictionary.json');
const backup = dictPath + '.preclean.bak';
if (!fs.existsSync(dictPath)) { console.error('dictionary.json not found'); process.exit(2); }
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
fs.copyFileSync(dictPath, backup);

function cleanValue(v) {
  if (!v || typeof v !== 'string') return v;
  // remove 'English Words' headings and trailing fragments
  return v.replace(/English\s*Words\d*/gi, '')
    .replace(/\bEnglish\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

let changed = 0;
for (const k of Object.keys(dict)) {
  const clean = cleanValue(dict[k]);
  if (clean !== dict[k]) { dict[k] = clean; changed++; }
}

fs.writeFileSync(dictPath, JSON.stringify(dict, null, 2), 'utf8');
console.log('Cleaned dictionary. Entries changed:', changed, 'backup at', backup);

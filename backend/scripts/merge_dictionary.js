const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, '..');
const dictPath = path.join(basePath, 'data', 'dictionary.json');
const lastUploadPath = path.join(basePath, 'last_upload.json');

function loadJson(p) {
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

const dict = loadJson(dictPath) || {};
const upload = loadJson(lastUploadPath);
if (!upload || !upload.text) {
  console.error('No last_upload.json with text found at', lastUploadPath);
  process.exit(2);
}

const text = upload.text;
const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

function isEnglishCandidate(line) {
  // Heuristic: mostly ascii letters, length 2..30, not starting with 'English'
  if (/^English\s*Words/i.test(line)) return false;
  if (line.length < 2 || line.length > 30) return false;
  if (!/^[A-Za-z'\- ]+$/.test(line)) return false;
  // avoid single characters and common small words that might be Turkish
  return true;
}

let i = 0;
let added = {};
while (i < lines.length) {
  const line = lines[i];
  if (isEnglishCandidate(line)) {
    const eng = line.toLowerCase().trim();
    // collect subsequent lines until next english candidate
    let j = i + 1;
    let trParts = [];
    while (j < lines.length && !isEnglishCandidate(lines[j])) {
      trParts.push(lines[j]);
      j++;
    }
    const tr = trParts.join(' ').trim();
    if (tr && !dict[eng]) {
      // store only first sentence/phrase up to 120 chars
      const short = tr.split(/[\.;]/)[0].trim();
      dict[eng] = short;
      added[eng] = short;
    }
    i = j;
  } else {
    i++;
  }
}

// backup original
const backupPath = dictPath + '.bak';
fs.copyFileSync(dictPath, backupPath);
fs.writeFileSync(dictPath, JSON.stringify(dict, null, 2), 'utf8');

console.log('Merged dictionary. New entries added:', Object.keys(added).length);
if (Object.keys(added).length > 0) {
  console.log('Sample additions:', Object.entries(added).slice(0,20));
}
process.exit(0);

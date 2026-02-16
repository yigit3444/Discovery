const express = require('express');
const multer = require('multer');
const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');
const { execSync } = require('child_process');
const os = require('os');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'uploads/' });

// Load local dictionary (English -> Turkish)
const DICT_PATH = path.join(__dirname, 'data', 'dictionary.json');
let dictionary = {};
try {
  dictionary = JSON.parse(fs.readFileSync(DICT_PATH, 'utf8'));
  console.log('Loaded dictionary, entries:', Object.keys(dictionary).length);
} catch (e) {
  console.warn('Could not load dictionary at', DICT_PATH, e.message);
}
const dictWords = Object.keys(dictionary);

function tokenize(text) {
  return text
    .replace(/[\u2018\u2019\u201c\u201d]/g, "'")
    .replace(/[^a-zA-Z\s']/g, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(w => w.length > 2);
}

function unique(arr) {
  return Array.from(new Set(arr));
}

function sampleArray(arr, n) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0 && n > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

app.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const filePath = path.resolve(req.file.path);
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    const text = data.text || '';
    const words = unique(tokenize(text));
    // If extracted words are few, try OCR on pages (useful for screenshots inside PDF)
    let finalText = text;
    let finalWords = words;
    try {
      if (finalWords.length < 40) {
        // try OCR if tools are available
        const ocrText = tryOcrPdf(filePath);
        if (ocrText && ocrText.length > finalText.length) {
          finalText = (finalText + '\n' + ocrText).trim();
          finalWords = unique(tokenize(finalText));
        }
      }
    } catch (ocrErr) {
      console.warn('OCR attempt failed:', ocrErr.message);
    }

    // return words and raw text
    res.json({ text: finalText, words: finalWords });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to parse PDF' });
  } finally {
    // remove uploaded file
    fs.unlink(filePath, () => {});
  }
});

function hasCommand(cmd) {
  try {
    if (process.platform === 'win32') {
      execSync(`where ${cmd}`, { stdio: 'ignore' });
    } else {
      execSync(`which ${cmd}`, { stdio: 'ignore' });
    }
    return true;
  } catch (e) {
    return false;
  }
}

function tryOcrPdf(pdfPath) {
  // Requires `pdftoppm` (Poppler) and `tesseract` to be installed on the system.
  if (!hasCommand('pdftoppm') || !hasCommand('tesseract')) {
    throw new Error('pdftoppm or tesseract not available on PATH');
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pdfocr-'));
  const outPrefix = path.join(tmpDir, 'page');
  // Convert PDF pages to PNGs: pdftoppm -png input.pdf outPrefix
  try {
    execSync(`pdftoppm -png "${pdfPath}" "${outPrefix}"`, { stdio: 'ignore' });
  } catch (e) {
    throw new Error('pdftoppm conversion failed: ' + e.message);
  }

  // Collect generated PNG files
  const imgs = fs.readdirSync(tmpDir).filter(f => f.endsWith('.png'))
    .map(f => path.join(tmpDir, f));

  let collected = '';
  for (const img of imgs) {
    try {
      // Use tesseract to OCR the image to stdout (English)
      const out = execSync(`tesseract "${img}" stdout -l eng`, { encoding: 'utf8' });
      collected += '\n' + out;
    } catch (e) {
      console.warn('tesseract failed on', img, e.message);
    }
  }

  // cleanup
  try {
    for (const f of fs.readdirSync(tmpDir)) fs.unlinkSync(path.join(tmpDir, f));
    fs.rmdirSync(tmpDir);
  } catch (e) {
    // ignore cleanup errors
  }

  return collected.trim();
}

app.post('/quiz', (req, res) => {
  // Expects { words: ['word1', 'word2', ...], count?: number }
  const { words, count = 100 } = req.body;
  if (!Array.isArray(words)) return res.status(400).json({ error: 'words array required' });

  // fuzzy match helpers
  function levenshtein(a, b) {
    if (!a) return b.length;
    if (!b) return a.length;
    const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) matrix[i][j] = matrix[i - 1][j - 1];
        else matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
      }
    }
    return matrix[b.length][a.length];
  }

  function findBestMatch(token) {
    if (!token) return null;
    const t = token.toLowerCase();
    if (dictionary[t]) return t; // exact
    // try simple normalization
    const cleaned = t.replace(/[^a-z]/g, '');
    if (dictionary[cleaned]) return cleaned;
    // startsWith
    for (const k of dictWords) if (k.startsWith(cleaned) && cleaned.length >= 3) return k;
    // levenshtein within threshold
    let best = null; let bestDist = Infinity;
    for (const k of dictWords) {
      const d = levenshtein(k, cleaned);
      if (d < bestDist) { bestDist = d; best = k; }
    }
    if (bestDist <= 2) return best;
    return null;
  }

  // map tokens -> dictionary keys
  const mapped = [];
  for (const w of words) {
    const m = findBestMatch(w);
    if (m && !mapped.includes(m)) mapped.push(m);
    if (mapped.length >= count) break;
  }

  const chosen = sampleArray(mapped, Math.min(count, mapped.length));

  // Build quiz items with improved distractors (prefer similar English words)
  const quiz = chosen.map(word => {
    const correct = dictionary[word];
    const candidates = dictWords.filter(k => k !== word && dictionary[k]);
    const scored = candidates.map(k => ({ key: k, dist: levenshtein(k, word), trans: dictionary[k] }));
    scored.sort((a, b) => {
      if (a.dist !== b.dist) return a.dist - b.dist;
      return Math.abs((a.trans || '').length - (correct || '').length) - Math.abs((b.trans || '').length - (correct || '').length);
    });

    const distractors = [];
    for (const s of scored) {
      if (distractors.length >= 3) break;
      if (!s.trans) continue;
      if (s.trans === correct) continue;
      if (!distractors.includes(s.trans)) distractors.push(s.trans);
    }

    if (distractors.length < 3) {
      const otherTranslations = candidates.map(k => dictionary[k]).filter(t => t && t !== correct && !distractors.includes(t));
      const fill = sampleArray(otherTranslations, Math.min(3 - distractors.length, otherTranslations.length));
      distractors.push(...fill);
    }

    while (distractors.length < 3) distractors.push('---');

    const options = sampleArray([correct].concat(distractors), 4);
    const correctIndex = options.indexOf(correct);
    return { word, options, correctIndex };
  });

  res.json({ count: quiz.length, quiz });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server listening on', PORT));

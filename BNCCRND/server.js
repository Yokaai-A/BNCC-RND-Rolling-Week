const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'feedback.json');
const PORT = process.env.PORT || 3000;

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify([] , null, 2), 'utf8');


function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    console.error('Failed to read data file', err);
    return [];
  }
}

function writeData(arr) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf8');
}

function generateId() {
  return `fb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

const VALID_DIVISIONS = ['LnT','EEO','PR','HRD','RnD'];
const VALID_STATUS = ['open','in-review','resolved'];

app.post('/api/feedback', (req, res) => {
  const { name, email, eventName, division, rating, comment, suggestion } = req.body;

  if (!name || !email || !eventName || !division || rating === undefined) {
    return res.status(400).json({ error: 'Missing required fields: name, email, eventName, division, rating' });
  }
  if (!VALID_DIVISIONS.includes(division)) {
    return res.status(400).json({ error: 'Invalid division' });
  }
  const ratingNum = Number(rating);
  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    return res.status(400).json({ error: 'Rating must be integer between 1 and 5' });
  }

  const all = readData();
  const newFb = {
    id: generateId(),
    name: String(name),
    email: String(email),
    eventName: String(eventName),
    division,
    rating: ratingNum,
    comment: comment ? String(comment) : '',
    suggestion: suggestion ? String(suggestion) : '',
    createdAt: new Date().toISOString(),
    status: 'open'
  };

  all.unshift(newFb); 
  writeData(all);
  return res.status(201).json(newFb);
});

app.get('/api/feedback', (req, res) => {
  const { status } = req.query;
  let all = readData();
  if (status) {
    if (!VALID_STATUS.includes(status)) return res.status(400).json({ error: 'Invalid status filter' });
    all = all.filter(fb => fb.status === status);
  }
  return res.json(all);
});

app.get('/api/feedback/:id', (req, res) => {
  const all = readData();
  const fb = all.find(x => x.id === req.params.id);
  if (!fb) return res.status(404).json({ error: 'Not found' });
  return res.json(fb);
});

app.put('/api/feedback/:id', (req, res) => {
  const id = req.params.id;
  const payload = req.body;
  const all = readData();
  const idx = all.findIndex(x => x.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });

  const fb = all[idx];

  if (payload.division && !VALID_DIVISIONS.includes(payload.division)) {
    return res.status(400).json({ error: 'Invalid division' });
  }
  if (payload.status && !VALID_STATUS.includes(payload.status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  if (payload.rating !== undefined) {
    const r = Number(payload.rating);
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      return res.status(400).json({ error: 'Rating must be integer between 1 and 5' });
    }
    fb.rating = r;
  }

  ['name','email','eventName','division','comment','suggestion','status'].forEach(k => {
    if (payload[k] !== undefined) fb[k] = payload[k];
  });

  all[idx] = fb;
  writeData(all);
  return res.json(fb);
});

app.delete('/api/feedback/:id', (req, res) => {
  const id = req.params.id;
  const all = readData();
  const idx = all.findIndex(x => x.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  all.splice(idx, 1);
  writeData(all);
  return res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`BNCC Feedback API is running on http://localhost:${PORT}`);
  console.log(`Serving static files from /public (place MainPage.html and admin.html there)`);
});

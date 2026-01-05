const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'whispers.json');

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize data file if it doesn't exist
function initDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ whispers: [] }));
  }
}

// Read whispers from file
function readWhispers() {
  initDataFile();
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  return data.whispers;
}

// Write whispers to file
function writeWhispers(whispers) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ whispers }, null, 2));
}

// Calculate whisper opacity based on age and hearts
function calculateOpacity(whisper) {
  const now = Date.now();
  const age = now - whisper.createdAt;
  const baseLifespan = 3600000; // 1 hour base lifespan
  const bonusPerHeart = 1800000; // 30 min bonus per heart
  const totalLifespan = baseLifespan + (whisper.hearts * bonusPerHeart);

  const opacity = Math.max(0, 1 - (age / totalLifespan));
  return opacity;
}

// Clean up faded whispers
function cleanupWhispers() {
  let whispers = readWhispers();
  whispers = whispers.filter(w => calculateOpacity(w) > 0.05);
  writeWhispers(whispers);
  return whispers;
}

// API Routes

// Get all active whispers
app.get('/api/whispers', (req, res) => {
  const whispers = cleanupWhispers();
  const whispersWithOpacity = whispers.map(w => ({
    ...w,
    opacity: calculateOpacity(w)
  }));
  res.json(whispersWithOpacity.reverse()); // Newest first
});

// Create a new whisper
app.post('/api/whispers', (req, res) => {
  const { message } = req.body;

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (message.length > 280) {
    return res.status(400).json({ error: 'Message too long (max 280 chars)' });
  }

  const whispers = readWhispers();
  const newWhisper = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
    message: message.trim(),
    hearts: 0,
    createdAt: Date.now()
  };

  whispers.push(newWhisper);
  writeWhispers(whispers);

  res.status(201).json({
    ...newWhisper,
    opacity: 1
  });
});

// Add a heart to a whisper
app.post('/api/whispers/:id/heart', (req, res) => {
  const whispers = readWhispers();
  const whisper = whispers.find(w => w.id === req.params.id);

  if (!whisper) {
    return res.status(404).json({ error: 'Whisper not found or has faded' });
  }

  whisper.hearts += 1;
  writeWhispers(whispers);

  res.json({
    ...whisper,
    opacity: calculateOpacity(whisper)
  });
});

// Get stats
app.get('/api/stats', (req, res) => {
  const whispers = readWhispers();
  const totalHearts = whispers.reduce((sum, w) => sum + w.hearts, 0);

  res.json({
    activeWhispers: whispers.length,
    totalHearts
  });
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Whisper Wall is listening on port ${PORT}`);
  initDataFile();
});

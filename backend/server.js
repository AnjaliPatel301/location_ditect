require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Location = require('./models/Location');

const app = express();

const {
  MONGO_URI = 'mongodb://127.0.0.1:27017/locshare',
  PORT = 4000,
  ADMIN_KEY = 'change-this-secret-key',
  FRONTEND_URL, // optional: set in Render to apni Netlify site ka URL
} = process.env;

// Agar FRONTEND_URL set hai to sirf wahi site allow hogi, warna sab (dev).
app.use(cors({ origin: FRONTEND_URL || '*' }));
app.use(express.json());

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err.message));

// --- Public endpoint: a visitor submits their location ---------------------
// The browser only reaches this AFTER the person has read the consent screen
// and clicked "Allow", and the browser's own permission prompt has been
// accepted. Nothing is collected silently.
app.post('/api/location', async (req, res) => {
  try {
    const { deviceId, lat, lng, accuracy, label, city, state, postcode, country } = req.body;

    if (!deviceId || typeof lat !== 'number' || typeof lng !== 'number') {
      return res
        .status(400)
        .json({ error: 'deviceId, lat and lng are required' });
    }

    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
      .toString()
      .split(',')[0]
      .trim();
    const userAgent = req.headers['user-agent'] || '';

    // Upsert by deviceId => one entry per device (no repeats).
    const doc = await Location.findOneAndUpdate(
      { deviceId },
      {
        $set: {
          lat,
          lng,
          accuracy: typeof accuracy === 'number' ? accuracy : null,
          city: city || '',
          state: state || '',
          postcode: postcode || '',
          country: country || '',
          label: label || '',
          ip,
          userAgent,
          lastSeen: new Date(),
        },
        $setOnInsert: { deviceId, firstSeen: new Date() },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ ok: true, id: doc._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// --- Admin auth middleware --------------------------------------------------
function requireAdmin(req, res, next) {
  const key = req.headers['x-admin-key'];
  if (!key || key !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// --- Admin endpoints --------------------------------------------------------
app.get('/api/locations', requireAdmin, async (req, res) => {
  const items = await Location.find().sort({ lastSeen: -1 }).lean();
  res.json(items);
});

app.delete('/api/locations/:id', requireAdmin, async (req, res) => {
  await Location.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));

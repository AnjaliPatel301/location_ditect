const mongoose = require('mongoose');

// One document per visitor device. The deviceId is generated in the
// browser and stored in localStorage, so each device creates exactly
// one entry (updated on repeat visits, never duplicated).
const LocationSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, unique: true, index: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  accuracy: { type: Number, default: null },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  postcode: { type: String, default: '' },
  country: { type: String, default: '' },
  label: { type: String, default: '' },
  ip: { type: String, default: '' },
  userAgent: { type: String, default: '' },
  firstSeen: { type: Date, default: Date.now },
  lastSeen: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Location', LocationSchema);

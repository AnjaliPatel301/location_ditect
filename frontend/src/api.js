import { API } from './config.js';

// Visitor apni location backend ko bhejta hai (consent ke baad).
export async function sendLocation(payload) {
  const res = await fetch(`${API}/api/location`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to send');
  return res.json();
}

// Admin sabhi locations fetch karta hai (key ke saath).
export async function fetchLocations(adminKey) {
  const res = await fetch(`${API}/api/locations`, {
    headers: { 'x-admin-key': adminKey },
  });
  if (res.status === 401) throw new Error('Galat admin key');
  if (!res.ok) throw new Error('Failed to load');
  return res.json();
}

export async function deleteLocation(id, adminKey) {
  const res = await fetch(`${API}/api/locations/${id}`, {
    method: 'DELETE',
    headers: { 'x-admin-key': adminKey },
  });
  if (!res.ok) throw new Error('Failed to delete');
  return res.json();
}

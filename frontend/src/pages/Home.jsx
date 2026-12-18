import React, { useEffect, useState } from 'react';
import { sendLocation } from '../api.js';
import { reverseGeocode } from '../geo.js';

// Stable per-device id so one device = one entry (no repeats).
function getDeviceId() {
  let id = localStorage.getItem('deviceId');
  if (!id) {
    id = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now() + Math.random());
    localStorage.setItem('deviceId', id);
  }
  return id;
}

export default function Home() {
  // states: intro | requesting | done | denied | error
  const [state, setState] = useState('intro');
  const [msg, setMsg] = useState('');

  // Already shared on this device? Skip the card.
  useEffect(() => {
    if (localStorage.getItem('shared') === '1') setState('done');
  }, []);

  function handleAllow() {
    if (!('geolocation' in navigator)) {
      setState('error');
      setMsg('Your browser does not support geolocation.');
      return;
    }
    setState('requesting');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const base = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        const addr = await reverseGeocode(base.lat, base.lng); // city/state/pincode/country
        try {
          await sendLocation({ deviceId: getDeviceId(), ...base, ...addr });
          localStorage.setItem('shared', '1');
          setState('done');
        } catch (e) {
          setState('error');
          setMsg(e.message);
        }
      },
      (err) => {
        setState('denied');
        setMsg(err.message);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  // After allow: nothing shown (minimal white page).
  if (state === 'done') {
    return (
      <div className="page">
        <p className="done-mark">✓</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        {state === 'intro' && (
          <>
            <div className="car-art">
              <svg viewBox="0 0 340 150" width="100%" aria-hidden="true">
                <defs>
                  <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ff6b7e" />
                    <stop offset="1" stopColor="#d11640" />
                  </linearGradient>
                  <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#d6ebff" />
                    <stop offset="1" stopColor="#9ab8d8" />
                  </linearGradient>
                </defs>
                <ellipse cx="170" cy="132" rx="140" ry="9" fill="rgba(0,0,0,0.10)" />
                <path
                  d="M24 112 L24 96 Q28 78 58 74 L96 72 Q112 52 152 48 L210 47 Q244 50 262 72 L306 80 Q324 84 322 100 L322 112 Z"
                  fill="url(#body)"
                />
                <path d="M114 70 Q130 54 154 52 L200 51 Q226 54 238 70 Z" fill="url(#glass)" />
                <path d="M170 56 L173 110" stroke="rgba(0,0,0,0.12)" strokeWidth="2" fill="none" />
                <rect x="40" y="88" width="26" height="5" rx="2.5" fill="#39e0ff" />
                <path d="M300 82 L316 86 Q320 90 316 94 L300 92 Z" fill="#fff7d6" />
                <g>
                  <circle cx="98" cy="110" r="22" fill="#1a1f29" />
                  <circle cx="98" cy="110" r="10" fill="#c7ccd6" />
                  <circle cx="98" cy="110" r="3.5" fill="#5b6675" />
                  <circle cx="254" cy="110" r="22" fill="#1a1f29" />
                  <circle cx="254" cy="110" r="10" fill="#c7ccd6" />
                  <circle cx="254" cy="110" r="3.5" fill="#5b6675" />
                </g>
              </svg>
            </div>
            <h1>Location Allow</h1>
            <p className="lead">We'll show your location on the map.</p>
            <button className="btn primary big" onClick={handleAllow}>
              Allow
            </button>
          </>
        )}

        {state === 'requesting' && (
          <>
            <h1>Detecting…</h1>
            <div className="loader" />
          </>
        )}

        {state === 'denied' && (
          <>
            <h1>No problem 🙂</h1>
            <p className="lead">Nothing was shared.</p>
            <button className="btn primary big" onClick={() => setState('intro')}>
              Change my mind
            </button>
          </>
        )}

        {state === 'error' && (
          <>
            <h1>Oops ⚠️</h1>
            <p className="lead">{msg || 'Something went wrong.'}</p>
            <button className="btn primary big" onClick={() => setState('intro')}>
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

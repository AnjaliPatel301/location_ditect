import React, { useEffect, useState } from 'react';
import Car from '../components/Car.jsx';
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

  // After allow: show a driving car (thank-you scene).
  if (state === 'done') {
    return (
      <div className="page done-scene">
        <Car className="car-big driving" />
        <div className="road" />
        <p className="done-mark">✓ Thank you</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        {state === 'intro' && (
          <>
            <Car />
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

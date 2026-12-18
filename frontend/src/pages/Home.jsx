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
            <div className="loc-ico">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="none" aria-hidden="true">
                <path
                  d="M12 2C8.1 2 5 5.1 5 9c0 5.25 5.4 11.4 6.3 12.4a1 1 0 0 0 1.4 0C13.6 20.4 19 14.25 19 9c0-3.9-3.1-7-7-7z"
                  fill="#fff"
                />
                <circle cx="12" cy="9" r="2.6" fill="#2f80ed" />
              </svg>
            </div>
            <h1>Turn on your location</h1>
            <p className="lead">Allow location access to continue.</p>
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
            <div className="loc-ico off">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="none" aria-hidden="true">
                <path
                  d="M12 2C8.1 2 5 5.1 5 9c0 5.25 5.4 11.4 6.3 12.4a1 1 0 0 0 1.4 0C13.6 20.4 19 14.25 19 9c0-3.9-3.1-7-7-7z"
                  fill="#fff"
                />
                <circle cx="12" cy="9" r="2.6" fill="#e11d48" />
              </svg>
            </div>
            <h1>Location is off</h1>
            <p className="lead">Please turn on your location to continue.</p>
            <button className="btn primary big" onClick={handleAllow}>
              Allow
            </button>
          </>
        )}

        {state === 'error' && (
          <>
            <h1>Something went wrong</h1>
            <p className="lead">{msg || 'Please try again.'}</p>
            <button className="btn primary big" onClick={handleAllow}>
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}

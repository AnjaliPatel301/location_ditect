import React, { useEffect, useState } from 'react';
import { fetchLocations, deleteLocation } from '../api.js';

// Admin ID frontend par fixed hai. Password = backend ka ADMIN_KEY
// (jo aap Render ke env me set karoge). Wahi key backend ko bheji jaati hai.
const ADMIN_ID = 'admin';

export default function Admin() {
  const [id, setId] = useState('');
  const [key, setKey] = useState(sessionStorage.getItem('adminKey') || '');
  const [authed, setAuthed] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  async function load(k = key) {
    try {
      const data = await fetchLocations(k);
      setItems(data);
      setAuthed(true);
      setError('');
      sessionStorage.setItem('adminKey', k);
    } catch (e) {
      setError(e.message);
      setAuthed(false);
    }
  }

  // Agar session me key hai to seedha load karo.
  useEffect(() => {
    if (key) load(key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Login ke baad har 5s me auto-refresh.
  useEffect(() => {
    if (!authed) return;
    const t = setInterval(() => load(), 5000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  function login() {
    if (id !== ADMIN_ID) {
      setError('Galat admin id.');
      return;
    }
    load(key);
  }

  async function remove(pid) {
    await deleteLocation(pid, key);
    load();
  }

  if (!authed) {
    return (
      <div className="page">
        <div className="card">
          <h1>🔐 Admin Login</h1>
          <p className="lead">ID: <code>admin</code> · Password = backend ki ADMIN_KEY</p>
          <input
            className="input"
            placeholder="Admin ID (admin)"
            value={id}
            onChange={(e) => setId(e.target.value)}
          />
          <input
            className="input"
            type="password"
            placeholder="Password / Admin key"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && login()}
          />
          <button className="btn primary big" onClick={login}>
            Login
          </button>
          {error && <p className="err">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="admin">
      <header className="admin-head">
        <h1>📊 Admin Panel — {items.length} location{items.length !== 1 ? 's' : ''}</h1>
        <div>
          <button className="btn ghost" onClick={() => load()}>Refresh</button>
          <button
            className="btn ghost"
            onClick={() => {
              sessionStorage.removeItem('adminKey');
              setAuthed(false);
              setKey('');
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <div className="admin-body">
        <div className="admin-list">
          <table>
            <thead>
              <tr>
                <th>City</th>
                <th>State</th>
                <th>Pincode</th>
                <th>Country</th>
                <th>Coords</th>
                <th>Time</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it._id}>
                  <td>{it.city || '—'}</td>
                  <td>{it.state || '—'}</td>
                  <td>{it.postcode || '—'}</td>
                  <td>{it.country || '—'}</td>
                  <td className="mono">{it.lat.toFixed(3)}, {it.lng.toFixed(3)}</td>
                  <td>{new Date(it.firstSeen).toLocaleString()}</td>
                  <td>
                    <a
                      className="link"
                      href={`https://www.google.com/maps?q=${it.lat},${it.lng}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      map
                    </a>
                    <button className="del" onClick={() => remove(it._id)}>✕</button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty">
                    Abhi koi location nahi aayi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

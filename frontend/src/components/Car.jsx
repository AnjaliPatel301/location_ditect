import React from 'react';

// Sporty car illustration (SVG) — fast, reliable, theme ke saath match.
export default function Car({ className = '' }) {
  return (
    <div className={`car-art ${className}`}>
      <svg viewBox="0 0 340 150" width="100%" aria-hidden="true">
        <defs>
          <linearGradient id="carBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff6b7e" />
            <stop offset="1" stopColor="#d11640" />
          </linearGradient>
          <linearGradient id="carGlass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d6ebff" />
            <stop offset="1" stopColor="#9ab8d8" />
          </linearGradient>
        </defs>
        <ellipse cx="170" cy="132" rx="140" ry="9" fill="rgba(0,0,0,0.10)" />
        <path
          d="M24 112 L24 96 Q28 78 58 74 L96 72 Q112 52 152 48 L210 47 Q244 50 262 72 L306 80 Q324 84 322 100 L322 112 Z"
          fill="url(#carBody)"
        />
        <path d="M114 70 Q130 54 154 52 L200 51 Q226 54 238 70 Z" fill="url(#carGlass)" />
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
  );
}

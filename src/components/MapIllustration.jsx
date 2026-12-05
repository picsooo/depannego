import React from 'react';

// Illustration de l'étape 3 de l'onboarding : un téléphone qui affiche
// la carte de l'appli (itinéraire + dépanneuse en route). 100 % SVG, sans Internet.
export default function MapIllustration() {
  const route = 'M70 330 C 90 280, 150 290, 160 240 S 120 160, 170 130 S 250 120, 250 70';
  return (
    <div className="map-illustration" aria-hidden="true">
      <svg viewBox="0 0 520 400" className="map-illu-bg">
        <defs>
          <radialGradient id="mi-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="260" cy="200" r="190" fill="url(#mi-glow)" />
      </svg>

      <div className="map-illu-phone">
        <div className="map-illu-notch" />
        <svg viewBox="0 0 320 400" className="map-illu-screen">
          {/* fond de carte */}
          <rect width="320" height="400" fill="#E9EEF2" />
          <path d="M0 250 Q 120 230 320 280 L320 400 L0 400 Z" fill="#CFE6F5" />
          <rect x="20" y="30" width="80" height="60" rx="6" fill="#DDE8D5" />
          <rect x="200" y="160" width="90" height="55" rx="6" fill="#DDE8D5" />
          <rect x="120" y="300" width="70" height="40" rx="6" fill="#DDE8D5" />
          {/* routes */}
          <g stroke="#FFFFFF" strokeWidth="10" fill="none" strokeLinecap="round">
            <path d="M-10 120 L330 100" />
            <path d="M-10 200 Q 160 180 330 230" />
            <path d="M110 -10 L140 410" />
            <path d="M230 -10 Q 210 200 260 410" />
          </g>
          <g stroke="#F6D58E" strokeWidth="5" fill="none" strokeLinecap="round">
            <path d="M-10 200 Q 160 180 330 230" />
          </g>
          {/* itinéraire */}
          <path d={route} stroke="#0B3D2C" strokeOpacity="0.25" strokeWidth="11" fill="none" strokeLinecap="round" />
          <path d={route} stroke="var(--accent)" strokeWidth="6" fill="none" strokeLinecap="round" className="map-illu-route" />

          {/* destination : l'utilisateur */}
          <g transform="translate(250 70)">
            <circle r="18" fill="#1A73E8" opacity="0.18" className="map-illu-ripple" />
            <circle r="8" fill="#1A73E8" stroke="#fff" strokeWidth="3" />
          </g>

          {/* dépanneuse qui suit l'itinéraire */}
          <g className="map-illu-truck">
            <circle r="17" fill="#fff" />
            <circle r="13" fill="var(--accent)" />
            <path d="M-7 3 h9 v-6 h3 l3 3 v3 h-1 M-7 3 v-5 h9" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
            <circle cx="-4" cy="5" r="1.8" fill="#fff" />
            <circle cx="4" cy="5" r="1.8" fill="#fff" />
            <animateMotion dur="7s" repeatCount="indefinite" rotate="0" path={route} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
          </g>

          {/* carte d'ETA */}
          <g transform="translate(16 352)">
            <rect width="288" height="36" rx="12" fill="#fff" />
            <circle cx="20" cy="18" r="5" fill="var(--accent)" className="map-illu-blink" />
            <text x="34" y="23" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="700" fill="#10131A">
              Dépanneur en route
            </text>
            <text x="274" y="23" textAnchor="end" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="800" fill="#00975F">
              8 min
            </text>
          </g>
        </svg>
      </div>

      <span className="map-illu-chip map-illu-chip-a">📍 GPS en temps réel</span>
      <span className="map-illu-chip map-illu-chip-b">🚛 Suivi du dépanneur</span>
    </div>
  );
}

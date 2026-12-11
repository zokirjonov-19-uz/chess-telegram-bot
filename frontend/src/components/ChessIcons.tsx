import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

/* ---------- TOP BAR & BRAND ICONS ---------- */

export const IconChessPawnLogo: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
    <defs>
      <linearGradient id="ccPawnGrad" x1="6" y1="3" x2="26" y2="29" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9ee05a" />
        <stop offset="55%" stopColor="#76b03e" />
        <stop offset="100%" stopColor="#4f7d24" />
      </linearGradient>
    </defs>
    <circle cx="16" cy="8.5" r="4.6" fill="url(#ccPawnGrad)" />
    <ellipse cx="14.5" cy="7.2" rx="1.4" ry="1.8" fill="#d9f99d" opacity="0.55" />
    <path
      d="M11.6 13.6c0-.8.7-1.4 1.5-1.4h5.8c.8 0 1.5.6 1.5 1.4 0 .7-.5 1.3-1.2 1.4l1.3 6.2c2.1.8 3.6 2.3 3.9 4.5.1.8-.5 1.5-1.3 1.5H8.9c-.8 0-1.4-.7-1.3-1.5.3-2.2 1.8-3.7 3.9-4.5l1.3-6.2c-.7-.1-1.2-.7-1.2-1.4z"
      fill="url(#ccPawnGrad)"
    />
    <rect x="7" y="26.5" width="18" height="2.6" rx="1.3" fill="#4f7d24" />
  </svg>
);

export const IconStreakFlame: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
    <defs>
      <linearGradient id="ccFlameOuter" x1="16" y1="2" x2="16" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffcf40" />
        <stop offset="55%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#dc2626" />
      </linearGradient>
      <linearGradient id="ccFlameInner" x1="16" y1="12" x2="16" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="65%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#fb923c" />
      </linearGradient>
    </defs>
    <path
      d="M17.2 2.6c.4 4.3-2.2 6.8-4.4 9-1.9 1.9-3.3 3.9-3.3 7.2 0 5 3.6 9.2 8.7 9.2 4.8 0 8.3-3.8 8.3-8.8 0-3.5-1.6-6.9-4-9.5-.5 2-1.6 3.1-2.7 3.5.9-3.6.2-7.5-2.6-10.6z"
      fill="url(#ccFlameOuter)"
    />
    <path
      d="M16.9 13.8c-.4 2.1-1.8 3.2-2.9 4.5-1 1.2-1.6 2.5-1.6 4.1 0 2.7 2 4.9 4.7 4.9 2.6 0 4.5-2 4.5-4.7 0-2.1-1.1-4.1-2.5-5.6-.3 1.1-.9 1.7-1.5 2 .4-1.8.2-3.7-.7-5.2z"
      fill="url(#ccFlameInner)"
    />
  </svg>
);

export const IconDiamondBlue: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
    <polygon points="8,5 24,5 30,12.5 16,28 2,12.5" fill="#0ea5e9" />
    <polygon points="8,5 24,5 21,12.5 11,12.5" fill="#7dd3fc" />
    <polygon points="8,5 11,12.5 2,12.5" fill="#bae6fd" />
    <polygon points="24,5 30,12.5 21,12.5" fill="#38bdf8" />
    <polygon points="11,12.5 21,12.5 16,28" fill="#38bdf8" />
    <polygon points="2,12.5 11,12.5 16,28" fill="#0284c7" />
    <polygon points="21,12.5 30,12.5 16,28" fill="#0369a1" />
  </svg>
);

export const IconFriendsDual: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
    {/* Back user (warm tan/gray) */}
    <circle cx="21" cy="11" r="4.2" fill="#d4a373" />
    <path d="M14.5 24.5c0-3.4 2.9-5.8 6.5-5.8s6.5 2.4 6.5 5.8v1.5H14.5v-1.5z" fill="#64748b" />
    {/* Front user (blue shirt, bright) */}
    <circle cx="12" cy="12" r="4.6" fill="#f1c27d" />
    <path d="M4.5 26.2c0-3.8 3.3-6.5 7.5-6.5s7.5 2.7 7.5 6.5V28h-15v-1.8z" fill="#0ea5e9" />
    <path d="M12 19.7c2.8 0 5.3 1.2 6.6 3.1l-6.6 1.7-6.6-1.7c1.3-1.9 3.8-3.1 6.6-3.1z" fill="#38bdf8" opacity="0.5" />
  </svg>
);

/* ---------- RATINGS ICONS (CHESS.COM EXACT STYLE) ---------- */

export const IconBullet: React.FC<IconProps> = ({ size = 38, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccBulletBody" x1="16" y1="12" x2="36" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="50%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
    </defs>
    {/* Speed lines */}
    <path d="M8 38l8-8" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
    <path d="M14 40l6-6" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
    <path d="M8 31l5-5" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
    {/* Bullet shell */}
    <g transform="rotate(-45 26 22)">
      <path
        d="M18 28V16c0-5.2 3.6-10 8-10s8 4.8 8 10v12H18z"
        fill="url(#ccBulletBody)"
      />
      <path d="M21 26V16.2c0-3.2 1.6-6.2 3.5-7.4" stroke="#fef9c3" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
      <rect x="17" y="29.5" width="18" height="4.2" rx="1.5" fill="#d97706" />
      <rect x="18" y="26.5" width="16" height="2.4" fill="#92400e" />
    </g>
  </svg>
);

export const IconRapid: React.FC<IconProps> = ({ size = 38, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccRapidRing" x1="10" y1="10" x2="38" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9be15d" />
        <stop offset="60%" stopColor="#76b03e" />
        <stop offset="100%" stopColor="#4d7c22" />
      </linearGradient>
    </defs>
    {/* Top button & side stem */}
    <rect x="20" y="5" width="8" height="4" rx="1.8" fill="#76b03e" />
    <rect x="22.5" y="8.5" width="3" height="3.5" fill="#4d7c22" />
    <path d="M35 12.5l3-2.6" stroke="#76b03e" strokeWidth="3.2" strokeLinecap="round" />
    {/* Outer case */}
    <circle cx="24" cy="27" r="16" fill="url(#ccRapidRing)" />
    {/* White face */}
    <circle cx="24" cy="27" r="11.8" fill="#f8fafc" />
    {/* Green quarter wedge */}
    <path d="M24 27V16.8a10.2 10.2 0 019.6 6.8L24 27z" fill="#81b64c" opacity="0.32" />
    {/* Hand & center pin */}
    <path d="M24 27V18.5" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M24 27l5.5 3.2" stroke="#4d7c22" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="24" cy="27" r="2.4" fill="#1e293b" />
  </svg>
);

export const IconBlitz: React.FC<IconProps> = ({ size = 38, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccBlitzGrad" x1="16" y1="6" x2="34" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="45%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <path
      d="M27.8 5.5L11.5 25.8c-.7.9-.1 2.2 1 2.2h9.2l-3.2 13.8c-.3 1.3 1.3 2.1 2.2 1.1l16-19.9c.7-.9.1-2.2-1-2.2h-9.2l3.4-14.1c.3-1.2-1.2-2.1-2.1-1.2z"
      fill="url(#ccBlitzGrad)"
    />
    <path
      d="M26.6 9.5L15.4 24.4h7.5"
      stroke="#ffffff"
      strokeWidth="1.8"
      strokeLinecap="round"
      opacity="0.55"
    />
  </svg>
);

export const IconDailySun: React.FC<IconProps> = ({ size = 38, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccSunOuter" x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <path
      d="M24 5l4.2 5.4 6.8-.9.9 6.8L41.3 20.5 38 26.6l2.4 6.4-6.4 2.4-2.4 6.4-6.4-2.4L24 43l-4.2-5.4-6.8.9-.9-6.8L6.7 27.5 10 21.4 7.6 15l6.4-2.4 2.4-6.4 6.4 2.4L24 5z"
      fill="url(#ccSunOuter)"
    />
    <circle cx="24" cy="24" r="10" fill="#fef08a" />
    <circle cx="22.5" cy="22" r="6" fill="#ffffff" opacity="0.45" />
  </svg>
);

export const IconPuzzleOrange: React.FC<IconProps> = ({ size = 38, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccPuzGrad" x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fb923c" />
        <stop offset="55%" stopColor="#ea580c" />
        <stop offset="100%" stopColor="#c2410c" />
      </linearGradient>
    </defs>
    <g transform="rotate(-14 24 24)">
      {/* Shadow base */}
      <path
        d="M12 16h7a4.2 4.2 0 118 0h7a2 2 0 012 2v7a4.2 4.2 0 110 8v5a2 2 0 01-2 2H12a2 2 0 01-2-2v-7a4.2 4.2 0 100-8v-5a2 2 0 012-2z"
        fill="#9a3412"
        transform="translate(0 2.5)"
      />
      <path
        d="M12 15h7a4.2 4.2 0 118 0h7a2 2 0 012 2v7a4.2 4.2 0 110 8v5a2 2 0 01-2 2H12a2 2 0 01-2-2v-7a4.2 4.2 0 100-8v-5a2 2 0 012-2z"
        fill="url(#ccPuzGrad)"
      />
      <path d="M13 18h5.5" stroke="#fed7aa" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
    </g>
  </svg>
);

export const IconStatsBars: React.FC<IconProps> = ({ size = 38, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccBarGrad" x1="10" y1="10" x2="38" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    <rect x="8" y="25" width="8.5" height="15" rx="2.2" fill="url(#ccBarGrad)" />
    <rect x="19.7" y="17" width="8.5" height="23" rx="2.2" fill="url(#ccBarGrad)" />
    <rect x="31.5" y="9" width="8.5" height="31" rx="2.2" fill="url(#ccBarGrad)" />
  </svg>
);

/* ---------- FEATURED & QUICK ACTION ICONS ---------- */

export const IconDailyCalendar: React.FC<IconProps> = ({ size = 40, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccCalBody" x1="8" y1="10" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9be15d" />
        <stop offset="100%" stopColor="#5c992b" />
      </linearGradient>
    </defs>
    <rect x="6" y="10" width="36" height="32" rx="7" fill="url(#ccCalBody)" />
    <path d="M6 17a7 7 0 017-7h22a7 7 0 017 7v3H6v-3z" fill="#46781f" />
    <rect x="14" y="6" width="4" height="8" rx="2" fill="#e2f5d5" />
    <rect x="30" y="6" width="4" height="8" rx="2" fill="#e2f5d5" />
    {/* White puzzle piece inside calendar */}
    <path
      d="M17.5 24h4a2.4 2.4 0 114.8 0h4a1.2 1.2 0 011.2 1.2v3.8a2.4 2.4 0 110 4.8v2.6a1.2 1.2 0 01-1.2 1.2h-12.8a1.2 1.2 0 01-1.2-1.2v-3.5a2.4 2.4 0 100-4.8v-2.9a1.2 1.2 0 011.2-1.2z"
      fill="#ffffff"
    />
  </svg>
);

export const IconChessBot: React.FC<IconProps> = ({ size = 40, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccBotGrad" x1="8" y1="8" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="100%" stopColor="#2563eb" />
      </linearGradient>
    </defs>
    <rect x="22" y="5" width="4" height="6" rx="2" fill="#93c5fd" />
    <circle cx="24" cy="5.5" r="3" fill="#38bdf8" />
    <rect x="8" y="12" width="32" height="28" rx="9" fill="url(#ccBotGrad)" />
    <rect x="13" y="18" width="22" height="12" rx="5" fill="#0f172a" />
    <circle cx="19" cy="24" r="2.8" fill="#38bdf8" />
    <circle cx="29" cy="24" r="2.8" fill="#38bdf8" />
    <rect x="18" y="33.5" width="12" height="2.6" rx="1.3" fill="#bfdbfe" />
  </svg>
);

export const IconPuzzleRush: React.FC<IconProps> = ({ size = 40, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccRushBg" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="50%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#dc2626" />
      </linearGradient>
    </defs>
    <path
      d="M25.5 4.5c.6 6.2-3.4 9.8-6.6 13-2.8 2.8-5 5.9-5 10.9 0 7.4 5.5 13.6 13.1 13.6 7.2 0 12.5-5.7 12.5-13.2 0-5.2-2.4-10.3-6.1-14.2-.8 3-2.4 4.6-4.1 5.3 1.4-5.4.3-11.2-3.8-15.4z"
      fill="url(#ccRushBg)"
    />
    <path
      d="M27.5 19.5l-7.2 9.2h4.4l-1.5 6.8 7.5-9.5h-4.5l1.3-6.5z"
      fill="#ffffff"
    />
  </svg>
);

export const IconTrophyGold: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M6 3h12v3h3v3c0 2.2-1.8 4-4 4h-.7A6 6 0 0113 15.9V18h4v2.5H7V18h4v-2.1A6 6 0 017.7 13H7c-2.2 0-4-1.8-4-4V6h3V3zm-1 5v1a2 2 0 002 2V8H5zm14 0h-2v3a2 2 0 002-2V8z"
      fill="#facc15"
    />
  </svg>
);

export const IconPlayTriangle: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M6.5 4.8c0-1 1.1-1.6 2-1.1l11.2 7.2c.8.5.8 1.7 0 2.2L8.5 20.3c-.9.5-2-.1-2-1.1V4.8z" />
  </svg>
);

/* ---------- BOTTOM NAV MONOCHROME CHESS.COM ICONS ---------- */

export const IconNavHome: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <circle cx="12" cy="6.2" r="3.3" />
    <path d="M8.8 10.2c0-.6.5-1 1.1-1h4.2c.6 0 1.1.4 1.1 1 0 .5-.4.9-.9 1l1 4.4c1.6.6 2.7 1.7 3 3.4.1.6-.4 1.1-1 1.1H6.7c-.6 0-1.1-.5-1-1.1.3-1.7 1.4-2.8 3-3.4l1-4.4c-.5-.1-.9-.5-.9-1z" />
    <rect x="5.5" y="19.6" width="13" height="2" rx="1" />
  </svg>
);

export const IconNavPuzzles: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M10.5 3.5a2.3 2.3 0 014.6 0V5h3.2c.9 0 1.7.8 1.7 1.7V10h-1.4a2.3 2.3 0 100 4.6H20v3.2c0 .9-.8 1.7-1.7 1.7h-3.4v-1.4a2.3 2.3 0 10-4.6 0v1.4H6.7c-.9 0-1.7-.8-1.7-1.7v-3.4h1.4a2.3 2.3 0 100-4.6H5V6.7C5 5.8 5.8 5 6.7 5h3.8V3.5z" />
  </svg>
);

export const IconNavLearn: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 3L1.8 8.3 12 13.6l8.2-4.3v5.8h2V8.3L12 3z" />
    <path d="M5.5 12v4.6c0 1.9 3 3.4 6.5 3.4s6.5-1.5 6.5-3.4V12L12 15.4 5.5 12z" />
  </svg>
);

export const IconNavFriends: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <circle cx="9" cy="8" r="3.4" />
    <path d="M3 18.8c0-2.9 2.7-4.8 6-4.8s6 1.9 6 4.8V20H3v-1.2z" />
    <circle cx="16.8" cy="9.2" r="2.7" opacity="0.8" />
    <path d="M15.4 14.3c3.1.2 5.6 1.9 5.6 4.5V20h-4.6v-1.2c0-1.8-.4-3.3-1-4.5z" opacity="0.8" />
  </svg>
);

export const IconNavHistory: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="4" y="5" width="16" height="2.6" rx="1.3" />
    <rect x="4" y="10.7" width="16" height="2.6" rx="1.3" />
    <rect x="4" y="16.4" width="16" height="2.6" rx="1.3" />
  </svg>
);


/* ---------- PUZZLES V11 CHESS.COM ICONS ---------- */

export const IconPuzzleShield: React.FC<IconProps> = ({ size = 28, className }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
    {/* Crossed swords behind */}
    <path d="M7 29L29 7M29 29L7 7" stroke="#cbd5e1" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M5 25l6 6M25 31l6-6" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
    {/* Green puzzle shield */}
    <path
      d="M18 6l9 3.6v7.4c0 6-3.8 10.7-9 13-5.2-2.3-9-7-9-13V9.6L18 6z"
      fill="#76b03e"
      stroke="#d9f99d"
      strokeWidth="1.5"
    />
    <path
      d="M15.5 14.5h5v5h-5v-5z"
      fill="#ffffff"
      opacity="0.9"
      transform="rotate(45 18 17)"
    />
  </svg>
);

export const IconCustomBook: React.FC<IconProps> = ({ size = 28, className }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
    <path
      d="M5 9.5C5 8.1 6.1 7 7.5 7H16c1.1 0 2 .9 2 2v19c0-.8-.9-1.5-2-1.5H7.5C6.1 26.5 5 25.4 5 24V9.5z"
      fill="#e2e8f0"
    />
    <path
      d="M31 9.5C31 8.1 29.9 7 28.5 7H20c-1.1 0-2 .9-2 2v19c0-.8.9-1.5 2-1.5h8.5c1.4 0 2.5-1.1 2.5-2.5V9.5z"
      fill="#f8fafc"
    />
    <path d="M5 24.5h11.5c.8 0 1.5.7 1.5 1.5v2H7.5C6.1 28 5 26.9 5 25.5v-1z" fill="#b45309" />
    <path d="M31 24.5H19.5c-.8 0-1.5.7-1.5 1.5v2h10.5c1.4 0 2.5-1.1 2.5-2.5v-1z" fill="#d97706" />
    {/* Mini pawn silhouette on left page */}
    <circle cx="11.2" cy="13.5" r="2" fill="#475569" />
    <path d="M8.8 21.5c.4-2.5 1.1-4.5 2.4-4.5s2 2 2.4 4.5H8.8z" fill="#475569" />
    {/* Lines on right page */}
    <rect x="21" y="12.5" width="7" height="2" rx="1" fill="#94a3b8" />
    <rect x="21" y="16.8" width="7" height="2" rx="1" fill="#94a3b8" />
    <rect x="21" y="21" width="5" height="2" rx="1" fill="#cbd5e1" />
  </svg>
);

export const IconShieldSurvival: React.FC<IconProps> = ({ size = 38, className }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="ccSurvGrad" x1="12" y1="8" x2="36" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="55%" stopColor="#2563eb" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
    </defs>
    <path
      d="M24 5L9 11v12c0 9.8 6.4 17.6 15 20.5 8.6-2.9 15-10.7 15-20.5V11L24 5z"
      fill="url(#ccSurvGrad)"
      stroke="#bae6fd"
      strokeWidth="2"
    />
    <path
      d="M24 14v18M16 23h16"
      stroke="#ffffff"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
  </svg>
);

export const IconMenuList: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <circle cx="5" cy="7" r="1.6" />
    <rect x="9" y="5.7" width="11" height="2.6" rx="1.3" />
    <circle cx="5" cy="12" r="1.6" />
    <rect x="9" y="10.7" width="11" height="2.6" rx="1.3" />
    <circle cx="5" cy="17" r="1.6" />
    <rect x="9" y="15.7" width="11" height="2.6" rx="1.3" />
  </svg>
);

export const IconCloseX: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" className={className}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const IconLevelBadge: React.FC<{ level: number; size?: number; className?: string }> = ({
  level,
  size = 30,
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
    <defs>
      <linearGradient id="ccLvlGrad" x1="6" y1="4" x2="30" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="55%" stopColor="#0284c7" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
    </defs>
    <path
      d="M18 3l12.5 7.2v15.6L18 33 5.5 25.8V10.2L18 3z"
      fill="url(#ccLvlGrad)"
      stroke="#bae6fd"
      strokeWidth="2"
    />
    <text
      x="18"
      y="22.5"
      textAnchor="middle"
      fill="#ffffff"
      fontSize="14"
      fontWeight="900"
      fontFamily="system-ui, -apple-system, sans-serif"
    >
      {level}
    </text>
  </svg>
);


/* ---------- V15 PROFILE & HISTORY REVIEW ICONS ---------- */

export const IconNavProfile: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20c0-3.8 3.4-6.4 7.5-6.4s7.5 2.6 7.5 6.4v1H4.5v-1z" />
  </svg>
);

export const IconStarReview: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="9.5" fill="#ffffff" />
    <path
      d="M12 5.6l1.8 3.7 4.1.6-3 2.9.7 4.1L12 15l-3.6 1.9.7-4.1-3-2.9 4.1-.6L12 5.6z"
      fill="#69a32e"
    />
  </svg>
);


/* ---------- V16 CHESS.COM VECTOR UI ICONS (ZERO EMOJIS!) ---------- */

export const IconSwordsChallenge: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
    <rect x="3" y="3" width="20" height="20" rx="4" fill="#3b3f4a" stroke="#64748b" strokeWidth="1.4" />
    <rect x="6" y="6" width="7" height="7" fill="#cbd5e1" opacity="0.85" />
    <rect x="13" y="13" width="7" height="7" fill="#cbd5e1" opacity="0.85" />
    <rect x="13" y="6" width="7" height="7" fill="#769656" />
    <rect x="6" y="13" width="7" height="7" fill="#769656" />
    <circle cx="22.5" cy="22.5" r="7" fill="#76b03e" stroke="#1e2229" strokeWidth="2" />
    <path d="M22.5 19v7M19 22.5h7" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

export const IconKeyRoom: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
    <defs>
      <linearGradient id="ccKeyGrad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <circle cx="11.5" cy="12" r="6.2" stroke="url(#ccKeyGrad)" strokeWidth="3.4" />
    <path d="M16.2 16.5L27 27.3M22.5 22.8l3.5-3.5M19.5 25.8l3.2-3.2" stroke="url(#ccKeyGrad)" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

export const IconSoundOn: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
    <path d="M15.5 8.5a5 5 0 010 7" />
    <path d="M18.8 5.5a9 9 0 010 13" />
  </svg>
);

export const IconSoundOff: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
    <line x1="22" y1="9" x2="16" y2="15" />
    <line x1="16" y1="9" x2="22" y2="15" />
  </svg>
);

export const IconResignFlag: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5 3v18" />
    <path d="M5 4h11l-2.5 4.5L16 13H5" fill="currentColor" fillOpacity="0.25" />
  </svg>
);

export const IconHintBulb: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 00-3.5 10.9c.7.5 1 1.2 1 2.1h5c0-.9.3-1.6 1-2.1A6 6 0 0012 3z" fill="#facc15" fillOpacity="0.25" />
  </svg>
);

export const IconUndoArrow: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 010 11H11" />
  </svg>
);

export const IconGearSettings: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
);

export const IconRetrySpin: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const IconBestStar: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2.8l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.7 6.6 19.6l1-6.1-4.4-4.3 6.1-.9L12 2.8z" />
  </svg>
);

export const IconCheckCircleGreen: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="12" r="10" fill="#76b03e" />
    <path d="M7.5 12.2l3 3 6-6.2" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);


/* ---------- V18 THEMES ICONS ---------- */

export const IconPaletteTheme: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M12 2.5C6.8 2.5 2.5 6.6 2.5 11.7c0 4.8 3.7 8.8 8.6 8.8 1.4 0 2.5-1 2.5-2.3 0-.6-.2-1.1-.6-1.5-.3-.4-.5-.9-.5-1.4 0-1.1.9-2 2-2h2.3c2.6 0 4.7-2.1 4.7-4.7 0-3.4-4.2-6.1-9.5-6.1z"
      fill="url(#ccPalGrad)"
    />
    <defs>
      <linearGradient id="ccPalGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9ee05a" />
        <stop offset="55%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#818cf8" />
      </linearGradient>
    </defs>
    <circle cx="7.5" cy="11" r="1.4" fill="#1e293b" />
    <circle cx="10.2" cy="7.2" r="1.4" fill="#1e293b" />
    <circle cx="14.8" cy="7.2" r="1.4" fill="#1e293b" />
    <circle cx="17.3" cy="10.6" r="1.4" fill="#1e293b" />
  </svg>
);

export const IconUploadPhoto: React.FC<IconProps> = ({ size = 26, className }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
    <rect x="3" y="5" width="18" height="15" rx="3" stroke="#cbd5e1" strokeWidth="2" />
    <circle cx="9" cy="10.5" r="2" fill="#cbd5e1" />
    <path d="M5 17.5l4.2-4.2 3.2 3 2.8-2.4 3.8 3.6" stroke="#cbd5e1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="20.5" cy="19.5" r="5.5" fill="#76b03e" stroke="#1e2229" strokeWidth="1.8" />
    <path d="M20.5 17v5M18 19.5h5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
  </svg>
);


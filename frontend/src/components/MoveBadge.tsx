import React from 'react';
import { MoveRating } from '../engine/moveClassifier';

export const BADGE_META: Record<
  MoveRating,
  { symbol: string; label: string; bg: string; squareTint: string }
> = {
  brilliant: {
    symbol: '!!',
    label: 'Brilliant',
    bg: '#1baca6',
    squareTint: 'rgba(27, 172, 166, 0.45)',
  },
  great: {
    symbol: '!',
    label: 'Great',
    bg: '#5c8bb0',
    squareTint: 'rgba(92, 139, 176, 0.42)',
  },
  best: {
    symbol: '★',
    label: 'Best',
    bg: '#96bc4b',
    squareTint: 'rgba(150, 188, 75, 0.40)',
  },
  excellent: {
    symbol: '👍',
    label: 'Excellent',
    bg: '#96bc4b',
    squareTint: 'rgba(150, 188, 75, 0.34)',
  },
  good: {
    symbol: '✓',
    label: 'Good',
    bg: '#95b776',
    squareTint: 'rgba(149, 183, 118, 0.30)',
  },
  book: {
    symbol: '📖',
    label: 'Book',
    bg: '#a88865',
    squareTint: 'rgba(168, 136, 101, 0.35)',
  },
  inaccuracy: {
    symbol: '?!',
    label: 'Inaccuracy',
    bg: '#f7c631',
    squareTint: 'rgba(247, 198, 49, 0.42)',
  },
  mistake: {
    symbol: '?',
    label: 'Mistake',
    bg: '#e6912c',
    squareTint: 'rgba(230, 145, 44, 0.44)',
  },
  miss: {
    symbol: '✕',
    label: 'Miss',
    bg: '#ff7769',
    squareTint: 'rgba(255, 119, 105, 0.44)',
  },
  blunder: {
    symbol: '??',
    label: 'Blunder',
    bg: '#ca3431',
    squareTint: 'rgba(202, 52, 49, 0.48)',
  },
};

export const MoveBadge: React.FC<{
  type: MoveRating;
  size?: number;
  inline?: boolean;
}> = ({ type, size = 22, inline = false }) => {
  const { symbol, bg } = BADGE_META[type];

  if (inline) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          backgroundColor: bg,
          color: '#ffffff',
          fontWeight: 800,
          fontSize: `${Math.round(size * 0.5)}px`,
          lineHeight: 1,
          flexShrink: 0,
        }}
      >
        {symbol}
      </span>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: '-6px',
        right: '-6px',
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        backgroundColor: bg,
        color: '#ffffff',
        fontWeight: 800,
        fontSize: `${Math.round(size * 0.5)}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.55)',
        border: '2px solid #ffffff',
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      {symbol}
    </div>
  );
};

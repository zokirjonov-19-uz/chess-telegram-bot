import React from 'react';
import { MoveRating } from '../engine/moveClassifier';

export const BADGE_META: Record<
  MoveRating,
  { symbol: string; label: string; bg: string; desc: string }
> = {
  brilliant: {
    symbol: '!!',
    label: 'Brilliant',
    bg: '#1baca6',
    desc: 'Ajoyib qurbonlik va pozitsiyani keskin kuchaytiruvchi yurish!',
  },
  great: {
    symbol: '!',
    label: 'Great',
    bg: '#5c8bb0',
    desc: 'Pozitsiyani saqlab qoluvchi yoki ustunlik beruvchi yagona kuchli yurish.',
  },
  best: {
    symbol: '★',
    label: 'Best',
    bg: '#96bc4b',
    desc: 'Dvigatel tavsiya qilgan eng kuchli yurish.',
  },
  excellent: {
    symbol: '👍',
    label: 'Excellent',
    bg: '#96bc4b',
    desc: 'Juda yaxshi va aniq yurish.',
  },
  good: {
    symbol: '✓',
    label: 'Good',
    bg: '#95b776',
    desc: 'Ishonchli, yaxshi yurish.',
  },
  inaccuracy: {
    symbol: '?!',
    label: 'Inaccuracy',
    bg: '#f7c631',
    desc: 'Noaniq yurish — yanada kuchliroq davom bor edi.',
  },
  mistake: {
    symbol: '?',
    label: 'Mistake',
    bg: '#e6912c',
    desc: 'Xato yurish — raqibga sezilarli imkoniyat berildi.',
  },
  blunder: {
    symbol: '??',
    label: 'Blunder',
    bg: '#ca3431',
    desc: 'Qo‘pol xato — pozitsiya yoki material jiddiy yo‘qotildi.',
  },
};

export const MoveBadge: React.FC<{ type: MoveRating }> = ({ type }) => {
  const { symbol, bg } = BADGE_META[type];

  return (
    <div
      style={{
        position: 'absolute',
        top: '-6px',
        right: '-6px',
        width: '22px',
        height: '22px',
        borderRadius: '50%',
        backgroundColor: bg,
        color: '#ffffff',
        fontWeight: 800,
        fontSize: '11px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.5)',
        border: '2px solid #ffffff',
        zIndex: 25,
        pointerEvents: 'none',
      }}
    >
      {symbol}
    </div>
  );
};

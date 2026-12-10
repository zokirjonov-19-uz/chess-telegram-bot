import React from 'react';

interface EvalBarProps {
  evalWhiteCp: number;
  mateIn?: number;
  orientation?: 'horizontal' | 'vertical';
  height?: number;
}

export function formatEvalScore(evalWhiteCp: number, mateIn?: number): string {
  if (mateIn !== undefined && mateIn !== 0) {
    return `${mateIn > 0 ? '+' : '-'}M${Math.abs(mateIn)}`;
  }
  const pawns = evalWhiteCp / 100;
  if (Math.abs(pawns) < 0.05) return '0.00';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(2)}`;
}

export const EvalBar: React.FC<EvalBarProps> = ({
  evalWhiteCp,
  mateIn,
  orientation = 'horizontal',
  height = 340,
}) => {
  let whitePercent = 50;
  if (mateIn !== undefined && mateIn !== 0) {
    whitePercent = mateIn > 0 ? 100 : 0;
  } else {
    const clamped = Math.max(-1000, Math.min(1000, evalWhiteCp));
    const winProb = 50 + 50 * (2 / (1 + Math.exp(-0.004 * clamped)) - 1);
    whitePercent = Math.max(4, Math.min(96, winProb));
  }

  const isWhiteWinning =
    mateIn !== undefined && mateIn !== 0 ? mateIn > 0 : evalWhiteCp >= 0;
  const label = formatEvalScore(evalWhiteCp, mateIn);

  if (orientation === 'horizontal') {
    return (
      <div className="eval-bar-h">
        <div
          className="eval-bar-h-white"
          style={{ width: `${whitePercent}%` }}
        />
        <span
          className={`eval-bar-h-label ${isWhiteWinning ? 'left' : 'right'}`}
        >
          {label}
        </span>
      </div>
    );
  }

  return (
    <div
      style={{
        width: '24px',
        height: `${height}px`,
        backgroundColor: '#262421',
        borderRadius: '4px',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        border: '1px solid #3d3a36',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: '100%',
          height: `${whitePercent}%`,
          backgroundColor: '#f0f0f0',
          transition: 'height 0.35s ease-out',
        }}
      />
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: '9px',
          fontWeight: 800,
          lineHeight: 1,
          top: isWhiteWinning ? 'auto' : '6px',
          bottom: isWhiteWinning ? '6px' : 'auto',
          color: isWhiteWinning ? '#262421' : '#f0f0f0',
          pointerEvents: 'none',
        }}
      >
        {label}
      </span>
    </div>
  );
};

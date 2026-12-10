import React from 'react';

interface EvalBarProps {
  evalWhiteCp: number;
  mateIn?: number;
  height?: number;
}

export const EvalBar: React.FC<EvalBarProps> = ({
  evalWhiteCp,
  mateIn,
  height = 340,
}) => {
  let whitePercent = 50;
  let label = '0.0';

  if (mateIn !== undefined) {
    whitePercent = mateIn > 0 ? 100 : 0;
    label = `M${Math.abs(mateIn)}`;
  } else {
    const clamped = Math.max(-1000, Math.min(1000, evalWhiteCp));
    const winProb = 50 + 50 * (2 / (1 + Math.exp(-0.004 * clamped)) - 1);
    whitePercent = Math.max(5, Math.min(95, winProb));
    label = (Math.abs(evalWhiteCp) / 100).toFixed(1);
  }

  const isWhiteWinning = mateIn !== undefined ? mateIn > 0 : evalWhiteCp >= 0;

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

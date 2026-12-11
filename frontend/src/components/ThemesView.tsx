import React, { useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import {
  BACKGROUND_THEMES,
  BOARD_THEMES,
  PIECE_SETS,
  useChessTheme,
} from '../utils/themeManager';
import { IconUploadPhoto } from './ChessIcons';
import { playMoveSound } from '../utils/chessSounds';

type ThemeTab = 'board' | 'pieces' | 'background';

interface ThemesViewProps {
  onShowToast?: (msg: string) => void;
}

const START_FEN = new Chess().fen();

export const ThemesView: React.FC<ThemesViewProps> = ({ onShowToast }) => {
  const {
    theme,
    boardTheme,
    pieceSet,
    backgroundTheme,
    darkSquareStyle,
    lightSquareStyle,
    customPieces,
    setBoard,
    setPieceSet,
    setBackground,
    setCustomBg,
  } = useChessTheme();

  const [tab, setTab] = useState<ThemeTab>('board');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const boardSize = Math.min(356, window.innerWidth - 28);

  const activeLabel =
    tab === 'board'
      ? boardTheme.name
      : tab === 'pieces'
      ? pieceSet.name
      : theme.backgroundId === 'custom'
      ? 'Shaxsiy rasm'
      : backgroundTheme.name;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/jpeg', 0.72);
          setCustomBg(compressed);
          playMoveSound();
          onShowToast?.('Shaxsiy orqa fon o‘rnatildi!');
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="thm-screen">
      {/* Live Interactive Chessboard Preview (Exact Chess.com Theme Screen!) */}
      <div
        className="board-glass-frame thm-preview-frame"
        style={{ width: boardSize + 8, height: boardSize + 8 }}
      >
        <Chessboard
          boardWidth={boardSize}
          position={START_FEN}
          arePiecesDraggable={false}
          customDarkSquareStyle={darkSquareStyle}
          customLightSquareStyle={lightSquareStyle}
          customPieces={customPieces}
        />
      </div>

      {/* 3 Tabs: Board | Pieces | Background */}
      <div className="thm-tabs-bar">
        <button
          className={`thm-tab-btn ${tab === 'board' ? 'active' : ''}`}
          onClick={() => setTab('board')}
        >
          Board
        </button>
        <button
          className={`thm-tab-btn ${tab === 'pieces' ? 'active' : ''}`}
          onClick={() => setTab('pieces')}
        >
          Pieces
        </button>
        <button
          className={`thm-tab-btn ${tab === 'background' ? 'active' : ''}`}
          onClick={() => setTab('background')}
        >
          Background
        </button>
      </div>

      {/* Active Theme Title */}
      <div className="thm-active-name">{activeLabel}</div>

      {/* 1. BOARD 5-COLUMN GRID (25 Boards) */}
      {tab === 'board' && (
        <div className="thm-grid-5">
          {BOARD_THEMES.map((b) => {
            const isSelected = theme.boardId === b.id;
            return (
              <button
                key={b.id}
                className={`thm-swatch-btn ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  setBoard(b.id);
                  playMoveSound();
                }}
                title={b.name}
              >
                <div className="thm-board-2x2">
                  <div style={b.light} />
                  <div style={b.dark} />
                  <div style={b.dark} />
                  <div style={b.light} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. PIECES 5-COLUMN GRID (25 Lichess SVG Piece Sets) */}
      {tab === 'pieces' && (
        <div className="thm-grid-5">
          {PIECE_SETS.map((p) => {
            const isSelected = theme.pieceSetId === p.id;
            return (
              <button
                key={p.id}
                className={`thm-swatch-btn piece-tile ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  setPieceSet(p.id);
                  playMoveSound();
                }}
                title={p.name}
              >
                <img
                  src={`/pieces/${p.lichessId}/wN.svg`}
                  alt={p.name}
                  className="thm-piece-img"
                  loading="lazy"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fb) {
                      img.dataset.fb = '1';
                      img.src = '/pieces/cburnett/wN.svg';
                    }
                  }}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* 3. BACKGROUND 5-COLUMN GRID (+ Custom Photo Upload + 25 Backgrounds) */}
      {tab === 'background' && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <div className="thm-grid-5">
            <button
              className={`thm-swatch-btn upload-tile ${
                theme.backgroundId === 'custom' ? 'active' : ''
              }`}
              onClick={() => fileInputRef.current?.click()}
              title="Galereyadan rasm yuklash"
            >
              <IconUploadPhoto size={28} />
            </button>

            {BACKGROUND_THEMES.map((bg) => {
              const isSelected = theme.backgroundId === bg.id;
              return (
                <button
                  key={bg.id}
                  className={`thm-swatch-btn bg-tile ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setBackground(bg.id);
                    playMoveSound();
                  }}
                  title={bg.name}
                >
                  <div className="thm-bg-fill" style={bg.swatchStyle} />
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};


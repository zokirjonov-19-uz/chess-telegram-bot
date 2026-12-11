import React, { useEffect, useMemo, useState } from 'react';

export interface BoardThemeDef {
  id: string;
  name: string;
  dark: Record<string, string> & React.CSSProperties;
  light: Record<string, string> & React.CSSProperties;
}

export interface PieceSetDef {
  id: string;
  name: string;
  lichessId: string;
}

export interface BackgroundThemeDef {
  id: string;
  name: string;
  cssBackground: string;
  swatchStyle: React.CSSProperties;
}

export interface SavedThemeState {
  boardId: string;
  pieceSetId: string;
  backgroundId: string;
  customBgDataUrl: string;
}

/* ==================== 25 BOARD THEMES ==================== */
export const BOARD_THEMES: BoardThemeDef[] = [
  {
    id: 'green',
    name: 'Green',
    dark: { backgroundColor: '#769656' },
    light: { backgroundColor: '#eeeed2' },
  },
  {
    id: 'walnut',
    name: 'Walnut Wood',
    dark: {
      backgroundColor: '#7d5434',
      backgroundImage:
        'repeating-linear-gradient(12deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 6px)',
    },
    light: {
      backgroundColor: '#c9a675',
      backgroundImage:
        'repeating-linear-gradient(12deg, rgba(120,70,20,0.08) 0px, rgba(120,70,20,0.08) 2px, transparent 2px, transparent 6px)',
    },
  },
  {
    id: 'tournament',
    name: 'Tournament',
    dark: { backgroundColor: '#316745' },
    light: { backgroundColor: '#eae9d2' },
  },
  {
    id: 'slate',
    name: 'Slate Blue',
    dark: { backgroundColor: '#364559' },
    light: { backgroundColor: '#697c93' },
  },
  {
    id: 'brown',
    name: 'Classic Brown',
    dark: { backgroundColor: '#b58863' },
    light: { backgroundColor: '#f0d9b5' },
  },
  {
    id: 'sky',
    name: 'Sky Ice',
    dark: { backgroundColor: '#789ab4' },
    light: { backgroundColor: '#dbe7f0' },
  },
  {
    id: 'newspaper',
    name: 'Newspaper',
    dark: {
      backgroundColor: '#c4c4be',
      backgroundImage:
        'repeating-linear-gradient(135deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px)',
    },
    light: { backgroundColor: '#e6e6e0' },
  },
  {
    id: 'maple',
    name: 'Maple Wood',
    dark: {
      backgroundColor: '#9c6f44',
      backgroundImage:
        'repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, transparent 3px, rgba(0,0,0,0.05) 6px)',
    },
    light: {
      backgroundColor: '#d9b98b',
      backgroundImage:
        'repeating-linear-gradient(90deg, rgba(130,80,30,0.07) 0px, transparent 3px, rgba(255,255,255,0.06) 6px)',
    },
  },
  {
    id: 'frost',
    name: 'Frost Blue',
    dark: { backgroundColor: '#bfd7ea' },
    light: { backgroundColor: '#eff5fa' },
  },
  {
    id: 'granite',
    name: 'Silver Granite',
    dark: {
      backgroundColor: '#aeb4bd',
      backgroundImage:
        'radial-gradient(rgba(0,0,0,0.16) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.22) 1px, transparent 0)',
      backgroundSize: '8px 8px',
      backgroundPosition: '0 0, 4px 4px',
    },
    light: {
      backgroundColor: '#d6dbe2',
      backgroundImage:
        'radial-gradient(rgba(0,0,0,0.09) 1px, transparent 0)',
      backgroundSize: '8px 8px',
    },
  },
  {
    id: 'marble',
    name: 'Dark Marble',
    dark: {
      backgroundColor: '#3d4045',
      backgroundImage:
        'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 45%, rgba(0,0,0,0.24) 100%)',
    },
    light: {
      backgroundColor: '#8d9299',
      backgroundImage:
        'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 50%, rgba(0,0,0,0.12) 100%)',
    },
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    dark: { backgroundColor: '#c8643c' },
    light: { backgroundColor: '#f3d2b3' },
  },
  {
    id: 'emerald',
    name: 'Emerald White',
    dark: { backgroundColor: '#4e9a36' },
    light: { backgroundColor: '#f8fafc' },
  },
  {
    id: 'stone',
    name: 'Stone Sand',
    dark: { backgroundColor: '#848073' },
    light: { backgroundColor: '#d1cdc0' },
  },
  {
    id: 'purple',
    name: 'Royal Purple',
    dark: { backgroundColor: '#8877b7' },
    light: { backgroundColor: '#efefef' },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    dark: { backgroundColor: '#666b73' },
    light: { backgroundColor: '#989ea8' },
  },
  {
    id: 'ocean',
    name: 'Ocean Blue',
    dark: { backgroundColor: '#467299' },
    light: { backgroundColor: '#e8edf2' },
  },
  {
    id: 'cherry',
    name: 'Cherry Wood',
    dark: {
      backgroundColor: '#7a2f1d',
      backgroundImage:
        'repeating-linear-gradient(18deg, rgba(255,210,170,0.06) 0px, transparent 3px, rgba(0,0,0,0.09) 6px)',
    },
    light: {
      backgroundColor: '#d9a474',
      backgroundImage:
        'repeating-linear-gradient(18deg, rgba(120,40,15,0.07) 0px, transparent 3px, rgba(255,255,255,0.05) 6px)',
    },
  },
  {
    id: 'bubblegum',
    name: 'Bubblegum',
    dark: { backgroundColor: '#f09bb8' },
    light: { backgroundColor: '#fdebf2' },
  },
  {
    id: 'crimson',
    name: 'Crimson Dark',
    dark: { backgroundColor: '#b53838' },
    light: { backgroundColor: '#30313a' },
  },
  {
    id: 'gold',
    name: 'Gold Ochre',
    dark: { backgroundColor: '#c98a1e' },
    light: { backgroundColor: '#f9e0a6' },
  },
  {
    id: 'olive',
    name: 'Olive Moss',
    dark: { backgroundColor: '#5f7344' },
    light: { backgroundColor: '#d8dec5' },
  },
  {
    id: 'coral',
    name: 'Coral Peach',
    dark: { backgroundColor: '#c2594a' },
    light: { backgroundColor: '#f5dbc8' },
  },
  {
    id: 'sand',
    name: 'Desert Sand',
    dark: { backgroundColor: '#bfa588' },
    light: { backgroundColor: '#e6d7c3' },
  },
  {
    id: 'midnight',
    name: 'Midnight Neon',
    dark: { backgroundColor: '#1e3a5f' },
    light: { backgroundColor: '#39557a' },
  },
];

/* ==================== 25 LICHESS SVG PIECE SETS ==================== */
export const PIECE_SETS: PieceSetDef[] = [
  { id: 'cburnett', name: 'Classic', lichessId: 'cburnett' },
  { id: 'maestro', name: 'Neo / Maestro', lichessId: 'maestro' },
  { id: 'merida', name: 'Merida', lichessId: 'merida' },
  { id: 'alpha', name: 'Alpha', lichessId: 'alpha' },
  { id: 'cardinal', name: 'Cardinal', lichessId: 'cardinal' },
  { id: 'california', name: 'California', lichessId: 'california' },
  { id: 'staunty', name: 'Staunty 3D', lichessId: 'staunty' },
  { id: 'gioco', name: 'Gioco', lichessId: 'gioco' },
  { id: 'tatiana', name: 'Tatiana', lichessId: 'tatiana' },
  { id: 'governor', name: 'Governor', lichessId: 'governor' },
  { id: 'dubrovny', name: 'Dubrovny', lichessId: 'dubrovny' },
  { id: 'fresca', name: 'Fresca', lichessId: 'fresca' },
  { id: 'kosal', name: 'Kosal', lichessId: 'kosal' },
  { id: 'leipzig', name: 'Leipzig', lichessId: 'leipzig' },
  { id: 'chessnut', name: 'Chessnut', lichessId: 'chessnut' },
  { id: 'chess7', name: 'Chess7', lichessId: 'chess7' },
  { id: 'companion', name: 'Companion', lichessId: 'companion' },
  { id: 'fantasy', name: 'Fantasy', lichessId: 'fantasy' },
  { id: 'spatial', name: 'Spatial', lichessId: 'spatial' },
  { id: 'reillycraig', name: 'Reillycraig', lichessId: 'reillycraig' },
  { id: 'riohacha', name: 'Riohacha', lichessId: 'riohacha' },
  { id: 'icpieces', name: 'IC Pieces', lichessId: 'icpieces' },
  { id: 'celtic', name: 'Celtic', lichessId: 'celtic' },
  { id: 'pixel', name: '8-Bit Pixel', lichessId: 'pixel' },
  { id: 'horsey', name: 'Horsey', lichessId: 'horsey' },
];

/* ==================== 25 BACKGROUND THEMES ==================== */
export const BACKGROUND_THEMES: BackgroundThemeDef[] = [
  {
    id: 'standard',
    name: 'Standard',
    cssBackground:
      'radial-gradient(circle at 20% 0%, #1b2838 0%, #0f1722 52%, #0a1018 100%)',
    swatchStyle: { background: '#26292e' },
  },
  {
    id: 'forest',
    name: 'Forest Green',
    cssBackground: 'linear-gradient(180deg, #1f3b26 0%, #162a1b 55%, #0e1c12 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #4b7a44, #274a23)' },
  },
  {
    id: 'charcoal',
    name: 'Charcoal',
    cssBackground: 'linear-gradient(180deg, #2d3035 0%, #1e2024 60%, #141619 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #4b5058, #22252a)' },
  },
  {
    id: 'silver',
    name: 'Silver Mist',
    cssBackground: 'linear-gradient(180deg, #4b5563 0%, #374151 55%, #1f2937 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #d1d5db, #9ca3af)' },
  },
  {
    id: 'walnut_bg',
    name: 'Dark Walnut',
    cssBackground:
      'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, transparent 8px, rgba(0,0,0,0.12) 16px), linear-gradient(180deg, #3c2618 0%, #24160e 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #5c3a21, #2e1b0e)' },
  },
  {
    id: 'midnight_glass',
    name: 'Midnight Glass',
    cssBackground:
      'radial-gradient(circle at 80% 15%, rgba(56,189,248,0.22), transparent 55%), linear-gradient(180deg, #121c2d 0%, #0b1220 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #253852, #0f172a)' },
  },
  {
    id: 'oak',
    name: 'Warm Oak',
    cssBackground:
      'repeating-linear-gradient(14deg, rgba(255,255,255,0.03) 0px, transparent 6px), linear-gradient(180deg, #5c4328 0%, #382716 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #d8b37c, #9a7445)' },
  },
  {
    id: 'crimson_bg',
    name: 'Deep Crimson',
    cssBackground:
      'radial-gradient(circle at 50% 0%, rgba(220,38,38,0.28), transparent 55%), linear-gradient(180deg, #3b1318 0%, #1c090c 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #8b1e24, #4c0d11)' },
  },
  {
    id: 'parchment',
    name: 'Parchment',
    cssBackground: 'linear-gradient(180deg, #4b473d 0%, #2e2b24 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #d6d0c0, #aca490)' },
  },
  {
    id: 'teal',
    name: 'Teal Lagoon',
    cssBackground:
      'radial-gradient(circle at 30% 10%, rgba(20,184,166,0.28), transparent 55%), linear-gradient(180deg, #0d3b44 0%, #071e24 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #0f766e, #0d3b44)' },
  },
  {
    id: 'meadow',
    name: 'Meadow Glow',
    cssBackground:
      'radial-gradient(circle at 75% 10%, rgba(163,230,53,0.24), transparent 52%), linear-gradient(180deg, #233b18 0%, #121f0c 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #a3e635, #4d7c0f)' },
  },
  {
    id: 'sky_clouds',
    name: 'Sky Blue',
    cssBackground:
      'radial-gradient(circle at 50% 0%, rgba(125,211,252,0.28), transparent 58%), linear-gradient(180deg, #1d4e89 0%, #0f294a 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #60a5fa, #2563eb)' },
  },
  {
    id: 'starry',
    name: 'Starry Night',
    cssBackground:
      'radial-gradient(white 1px, transparent 0), radial-gradient(rgba(186,230,253,0.7) 1px, transparent 0), linear-gradient(180deg, #091326 0%, #050a14 100%)',
    swatchStyle: {
      backgroundColor: '#091326',
      backgroundImage: 'radial-gradient(#ffffff 1px, transparent 0)',
      backgroundSize: '12px 12px',
    },
  },
  {
    id: 'ocean_bg',
    name: 'Deep Ocean',
    cssBackground:
      'radial-gradient(circle at 50% 0%, rgba(14,165,233,0.34), transparent 60%), linear-gradient(180deg, #073959 0%, #041d30 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #0284c7, #082f49)' },
  },
  {
    id: 'amethyst',
    name: 'Royal Amethyst',
    cssBackground:
      'radial-gradient(circle at 25% 15%, rgba(168,85,247,0.28), transparent 55%), linear-gradient(180deg, #26143f 0%, #130921 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #9333ea, #3b0764)' },
  },
  {
    id: 'sunset',
    name: 'Sunset Amber',
    cssBackground:
      'radial-gradient(circle at 80% 0%, rgba(251,146,60,0.3), transparent 55%), linear-gradient(180deg, #3c1e16 0%, #1c0d0a 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #f97316, #7c2d12)' },
  },
  {
    id: 'emerald_velvet',
    name: 'Emerald Velvet',
    cssBackground:
      'radial-gradient(circle at 50% 10%, rgba(16,185,129,0.26), transparent 58%), linear-gradient(180deg, #0b3326 0%, #061b14 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #10b981, #064e3b)' },
  },
  {
    id: 'arctic',
    name: 'Arctic Frost',
    cssBackground:
      'radial-gradient(circle at 50% 0%, rgba(186,230,253,0.24), transparent 55%), linear-gradient(180deg, #1e3346 0%, #101d29 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #bae6fd, #334155)' },
  },
  {
    id: 'carbon',
    name: 'Carbon Fiber',
    cssBackground:
      'repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 4px, transparent 4px, transparent 8px), linear-gradient(180deg, #181a1f 0%, #0d0f12 100%)',
    swatchStyle: {
      backgroundColor: '#1a1c20',
      backgroundImage:
        'repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0 3px, transparent 3px 6px)',
    },
  },
  {
    id: 'sakura',
    name: 'Sakura Dusk',
    cssBackground:
      'radial-gradient(circle at 75% 10%, rgba(244,114,182,0.28), transparent 55%), linear-gradient(180deg, #331729 0%, #1a0b15 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #f472b6, #831843)' },
  },
  {
    id: 'copper',
    name: 'Copper Bronze',
    cssBackground:
      'radial-gradient(circle at 30% 15%, rgba(217,119,6,0.26), transparent 55%), linear-gradient(180deg, #362213 0%, #1a1009 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #d97706, #451a03)' },
  },
  {
    id: 'pine',
    name: 'Mossy Pine',
    cssBackground: 'linear-gradient(180deg, #1c2f25 0%, #0f1a14 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #365314, #14532d)' },
  },
  {
    id: 'nebula',
    name: 'Indigo Nebula',
    cssBackground:
      'radial-gradient(circle at 20% 20%, rgba(99,102,241,0.34), transparent 52%), radial-gradient(circle at 80% 75%, rgba(236,72,153,0.2), transparent 55%), linear-gradient(180deg, #131233 0%, #09081a 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #6366f1, #312e81)' },
  },
  {
    id: 'obsidian',
    name: 'Obsidian Gold',
    cssBackground:
      'radial-gradient(circle at 50% 0%, rgba(250,204,21,0.2), transparent 52%), linear-gradient(180deg, #1a1812 0%, #0c0b08 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #eab308, #1c1917)' },
  },
  {
    id: 'rose_quartz',
    name: 'Rose Quartz',
    cssBackground:
      'radial-gradient(circle at 50% 10%, rgba(251,113,133,0.26), transparent 56%), linear-gradient(180deg, #331921 0%, #1a0c11 100%)',
    swatchStyle: { background: 'linear-gradient(145deg, #fb7185, #4c0519)' },
  },
];

const THEME_STORAGE_KEY = 'chess_bot_theme_v1';
const THEME_EVENT = 'chess-bot-theme-updated';

const DEFAULT_THEME: SavedThemeState = {
  boardId: 'green',
  pieceSetId: 'cburnett',
  backgroundId: 'standard',
  customBgDataUrl: '',
};

export function loadSavedTheme(): SavedThemeState {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw);
    return {
      boardId: typeof parsed.boardId === 'string' ? parsed.boardId : 'green',
      pieceSetId: typeof parsed.pieceSetId === 'string' ? parsed.pieceSetId : 'cburnett',
      backgroundId: typeof parsed.backgroundId === 'string' ? parsed.backgroundId : 'standard',
      customBgDataUrl: typeof parsed.customBgDataUrl === 'string' ? parsed.customBgDataUrl : '',
    };
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyBackgroundToDocument(state: SavedThemeState): void {
  if (typeof document === 'undefined') return;
  const body = document.body;
  if (state.backgroundId === 'custom' && state.customBgDataUrl) {
    body.style.background = `linear-gradient(rgba(10, 14, 22, 0.45), rgba(10, 14, 22, 0.55)), url("${state.customBgDataUrl}") center / cover fixed no-repeat`;
    return;
  }
  const bg =
    BACKGROUND_THEMES.find((b) => b.id === state.backgroundId) ||
    BACKGROUND_THEMES[0];
  body.style.background = bg.cssBackground;
  if (bg.id === 'starry') {
    body.style.backgroundSize = '38px 38px, 52px 52px, cover';
    body.style.backgroundPosition = '0 0, 19px 26px, 0 0';
  } else {
    body.style.backgroundSize = '';
    body.style.backgroundPosition = '';
  }
  body.style.backgroundAttachment = 'fixed';
}

export function saveThemeState(next: SavedThemeState): SavedThemeState {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  applyBackgroundToDocument(next);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: next }));
  return next;
}

const PIECE_CODES = [
  'wP', 'wN', 'wB', 'wR', 'wQ', 'wK',
  'bP', 'bN', 'bB', 'bR', 'bQ', 'bK',
] as const;

export function buildCustomPieces(pieceSetId: string): Record<string, (props: { squareWidth: number }) => React.ReactElement> {
  const setMeta = PIECE_SETS.find((p) => p.id === pieceSetId) || PIECE_SETS[0];
  const map: Record<string, (props: { squareWidth: number }) => React.ReactElement> = {};
  for (const code of PIECE_CODES) {
    map[code] = ({ squareWidth }) => (
      <img
        src={`/pieces/${setMeta.lichessId}/${code}.svg`}
        alt={code}
        draggable={false}
        style={{
          width: squareWidth,
          height: squareWidth,
          display: 'block',
          userSelect: 'none',
          pointerEvents: 'none',
        }}
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.dataset.fb) {
            img.dataset.fb = '1';
            img.src = `/pieces/cburnett/${code}.svg`;
          }
        }}
      />
    );
  }
  return map;
}

export function useChessTheme() {
  const [theme, setTheme] = useState<SavedThemeState>(() => {
    const initial = loadSavedTheme();
    applyBackgroundToDocument(initial);
    return initial;
  });

  useEffect(() => {
    applyBackgroundToDocument(theme);
  }, [theme]);

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<SavedThemeState>).detail;
      if (detail) setTheme(detail);
      else setTheme(loadSavedTheme());
    };
    window.addEventListener(THEME_EVENT, handler);
    return () => window.removeEventListener(THEME_EVENT, handler);
  }, []);

  const boardTheme = useMemo(
    () => BOARD_THEMES.find((b) => b.id === theme.boardId) || BOARD_THEMES[0],
    [theme.boardId]
  );

  const pieceSet = useMemo(
    () => PIECE_SETS.find((p) => p.id === theme.pieceSetId) || PIECE_SETS[0],
    [theme.pieceSetId]
  );

  const backgroundTheme = useMemo(
    () => BACKGROUND_THEMES.find((b) => b.id === theme.backgroundId) || BACKGROUND_THEMES[0],
    [theme.backgroundId]
  );

  const customPieces = useMemo(
    () => buildCustomPieces(pieceSet.id),
    [pieceSet.id]
  );

  const setBoard = (boardId: string) =>
    saveThemeState({ ...loadSavedTheme(), boardId });

  const setPieceSet = (pieceSetId: string) =>
    saveThemeState({ ...loadSavedTheme(), pieceSetId });

  const setBackground = (backgroundId: string) =>
    saveThemeState({ ...loadSavedTheme(), backgroundId });

  const setCustomBg = (customBgDataUrl: string) =>
    saveThemeState({
      ...loadSavedTheme(),
      backgroundId: 'custom',
      customBgDataUrl,
    });

  return {
    theme,
    boardTheme,
    pieceSet,
    backgroundTheme,
    darkSquareStyle: boardTheme.dark,
    lightSquareStyle: boardTheme.light,
    customPieces,
    setBoard,
    setPieceSet,
    setBackground,
    setCustomBg,
  };
}


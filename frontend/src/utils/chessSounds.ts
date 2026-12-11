// Real MP3 chess sound effects placed in /sounds/*.mp3
// Preloaded for instant playback inside Telegram WebView

const SOUND_KEY = 'chess_bot_sound_muted_v1';
let soundMuted = false;

try {
  soundMuted = window.localStorage.getItem(SOUND_KEY) === '1';
} catch {
  // ignore
}

export function isSoundMuted(): boolean {
  return soundMuted;
}

export function setSoundMuted(muted: boolean): void {
  soundMuted = muted;
  try {
    window.localStorage.setItem(SOUND_KEY, muted ? '1' : '0');
  } catch {
    // ignore
  }
}

type SoundName =
  | 'move'
  | 'capture'
  | 'castle'
  | 'check'
  | 'checkmate'
  | 'promote'
  | 'stalemate'
  | 'notify';

const SOUND_FILES: Record<SoundName, string> = {
  move: '/sounds/move.mp3',
  capture: '/sounds/capture.mp3',
  castle: '/sounds/castle.mp3',
  check: '/sounds/check.mp3',
  checkmate: '/sounds/checkmate.mp3',
  promote: '/sounds/promote.mp3',
  stalemate: '/sounds/stalemate.mp3',
  notify: '/sounds/notify.mp3',
};

const audioPool: Partial<Record<SoundName, HTMLAudioElement>> = {};

function getAudio(name: SoundName): HTMLAudioElement {
  let el = audioPool[name];
  if (!el) {
    el = new Audio(SOUND_FILES[name]);
    el.preload = 'auto';
    audioPool[name] = el;
  }
  return el;
}

// Preload common sounds silently on first user interaction
if (typeof window !== 'undefined') {
  (['move', 'capture', 'check', 'castle', 'checkmate', 'promote', 'stalemate', 'notify'] as SoundName[]).forEach(
    (name) => {
      try {
        getAudio(name);
      } catch {
        // ignore
      }
    }
  );
}

function playTrack(name: SoundName, volume = 0.88): void {
  if (soundMuted) return;
  try {
    const base = getAudio(name);
    // Clone node if already playing so fast consecutive moves overlap cleanly
    const node = base.paused ? base : (base.cloneNode(true) as HTMLAudioElement);
    node.volume = volume;
    node.currentTime = 0;
    const p = node.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  } catch {
    // ignore autoplay blocks
  }
}

export function playMoveSound(): void {
  playTrack('move', 0.85);
}

export function playCaptureSound(): void {
  playTrack('capture', 0.9);
}

export function playCastleSound(): void {
  playTrack('castle', 0.88);
}

export function playCheckSound(): void {
  playTrack('check', 0.9);
}

export function playCheckmateSound(_isVictory = true): void {
  playTrack('checkmate', 0.92);
}

export function playPromoteSound(): void {
  playTrack('promote', 0.9);
}

export function playStalemateSound(): void {
  playTrack('stalemate', 0.88);
}

export function playNotifySound(): void {
  playTrack('notify', 0.85);
}

export function playWrongSound(): void {
  playTrack('notify', 0.75);
}

export function playSuccessSound(): void {
  playTrack('promote', 0.85);
}

export function playSoundForMove(opts: {
  captured?: string;
  san?: string;
  isCheck?: boolean;
  isCheckmate?: boolean;
  isStalemate?: boolean;
  isPromotion?: boolean;
  isVictory?: boolean;
}): void {
  if (opts.isCheckmate) {
    playCheckmateSound(opts.isVictory !== false);
  } else if (opts.isStalemate) {
    playStalemateSound();
  } else if (opts.isCheck) {
    playCheckSound();
  } else if (opts.isPromotion || (opts.san && opts.san.includes('='))) {
    playPromoteSound();
  } else if (opts.san === 'O-O' || opts.san === 'O-O-O') {
    playCastleSound();
  } else if (opts.captured) {
    playCaptureSound();
  } else {
    playMoveSound();
  }
}


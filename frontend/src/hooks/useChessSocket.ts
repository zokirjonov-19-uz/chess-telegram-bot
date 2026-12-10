import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        initDataUnsafe?: {
          user?: { id: number; first_name?: string; username?: string };
        };
      };
    };
  }
}

export interface IncomingMove {
  from: string;
  to: string;
  promotion?: string;
  san?: string;
}

export function useChessSocket(
  onOpponentMove: (move: IncomingMove) => void,
  onRematch?: () => void
) {
  const wsRef = useRef<WebSocket | null>(null);
  const [myColor, setMyColor] = useState<'w' | 'b' | 'spectator'>('w');
  const [status, setStatus] = useState('Raqib kutilmoqda...');
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();

    const params = new URLSearchParams(window.location.search);
    const roomId = params.get('room');
    if (!roomId) {
      setStatus('Lokal rejim (Demo)');
      return;
    }

    const tgId = tg?.initDataUnsafe?.user?.id || 0;
    const name = encodeURIComponent(tg?.initDataUnsafe?.user?.first_name || 'Player');
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/${roomId}?tg_id=${tgId}&name=${name}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'init') {
        setMyColor(data.color);
      } else if (data.type === 'start') {
        setStatus('O‘yin boshlandi');
      } else if (data.type === 'move') {
        onOpponentMove(data);
      } else if (data.type === 'rematch') {
        onRematch?.();
      }
    };

    return () => ws.close();
  }, [onOpponentMove, onRematch]);

  const sendMove = (from: string, to: string, san: string, promotion = 'q') => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'move', from, to, san, promotion }));
    }
  };

  const sendRematch = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'rematch' }));
    }
  };

  const sendGameOver = (summary: {
    winner: string;
    whiteAccuracy: number;
    blackAccuracy: number;
    brilliants: number;
    greats: number;
    blunders: number;
  }) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'game_over', ...summary }));
    }
  };

  return { myColor, status, connected, sendMove, sendRematch, sendGameOver };
}

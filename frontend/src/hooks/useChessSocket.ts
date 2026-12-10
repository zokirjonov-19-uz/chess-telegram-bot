import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        openTelegramLink?: (url: string) => void;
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

interface UseChessSocketOptions {
  roomId: string;
  enabled: boolean;
  onInitMoves: (moves: IncomingMove[]) => void;
  onOpponentMove: (move: IncomingMove) => void;
  onOpponentResign?: (color: 'w' | 'b') => void;
  onRematch?: () => void;
}

export function useChessSocket({
  roomId,
  enabled,
  onInitMoves,
  onOpponentMove,
  onOpponentResign,
  onRematch,
}: UseChessSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [myColor, setMyColor] = useState<'w' | 'b' | 'spectator'>('w');
  const [status, setStatus] = useState('Do‘st kutilmoqda...');
  const [opponentJoined, setOpponentJoined] = useState(false);
  const [botUsername, setBotUsername] = useState('');

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();

    fetch('/api/config')
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg?.botUsername) setBotUsername(cfg.botUsername);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!enabled || !roomId) return;

    const tg = window.Telegram?.WebApp;
    const tgId = tg?.initDataUnsafe?.user?.id || 0;
    const name = encodeURIComponent(tg?.initDataUnsafe?.user?.first_name || 'Player');
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/${roomId}?tg_id=${tgId}&name=${name}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus('Xonaga ulandi. Do‘st kutilmoqda...');
    };

    ws.onclose = () => {
      setOpponentJoined(false);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'init') {
        setMyColor(data.color);
        if (Array.isArray(data.moves) && data.moves.length > 0) {
          onInitMoves(data.moves);
        }
        if (data.playersCount >= 2) {
          setOpponentJoined(true);
          setStatus('O‘yin boshlandi!');
        } else {
          setOpponentJoined(false);
          setStatus('Do‘st kutilmoqda...');
        }
      } else if (data.type === 'start') {
        setOpponentJoined(true);
        setStatus('Raqib qo‘shildi! O‘yin boshlandi.');
      } else if (data.type === 'move') {
        onOpponentMove(data);
      } else if (data.type === 'resign') {
        onOpponentResign?.(data.color);
      } else if (data.type === 'rematch') {
        onRematch?.();
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [roomId, enabled, onInitMoves, onOpponentMove, onOpponentResign, onRematch]);

  const sendMove = (from: string, to: string, san: string, promotion = 'q') => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'move', from, to, san, promotion }));
    }
  };

  const sendResign = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'resign' }));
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

  return {
    myColor,
    status,
    opponentJoined,
    botUsername,
    sendMove,
    sendResign,
    sendRematch,
    sendGameOver,
  };
}

import { useCallback, useEffect, useRef, useState } from 'react';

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
  onDrawOffer?: (fromName: string) => void;
  onDrawAccept?: () => void;
  onDrawDecline?: () => void;
  onRematch?: () => void;
}

export function useChessSocket({
  roomId,
  enabled,
  onInitMoves,
  onOpponentMove,
  onOpponentResign,
  onDrawOffer,
  onDrawAccept,
  onDrawDecline,
  onRematch,
}: UseChessSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [myColor, setMyColor] = useState<'w' | 'b' | 'spectator'>('w');
  const [status, setStatus] = useState('Do‘st kutilmoqda...');
  const [opponentJoined, setOpponentJoined] = useState(false);
  const [opponentName, setOpponentName] = useState('Raqib');
  const [botUsername, setBotUsername] = useState('');

  const callbacksRef = useRef({
    onInitMoves,
    onOpponentMove,
    onOpponentResign,
    onDrawOffer,
    onDrawAccept,
    onDrawDecline,
    onRematch,
  });

  useEffect(() => {
    callbacksRef.current = {
      onInitMoves,
      onOpponentMove,
      onOpponentResign,
      onDrawOffer,
      onDrawAccept,
      onDrawDecline,
      onRematch,
    };
  });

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
    const rawName = tg?.initDataUnsafe?.user?.first_name || 'Player';
    const name = encodeURIComponent(rawName);
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/${roomId}?tg_id=${tgId}&name=${name}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus('Do‘st kutilmoqda...');
    };

    ws.onclose = () => {
      setOpponentJoined(false);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const cb = callbacksRef.current;

      if (data.type === 'init') {
        setMyColor(data.color);
        if (Array.isArray(data.players)) {
          const opp = data.players.find((p: { name: string; color: string }) => p.color !== data.color);
          if (opp?.name) setOpponentName(decodeURIComponent(opp.name));
        }
        if (Array.isArray(data.moves) && data.moves.length > 0) {
          cb.onInitMoves(data.moves);
        }
        if (data.playersCount >= 2) {
          setOpponentJoined(true);
          setStatus('O‘yin boshlandi');
        } else {
          setOpponentJoined(false);
          setStatus('Do‘st kutilmoqda...');
        }
      } else if (data.type === 'start') {
        setOpponentJoined(true);
        setStatus('Raqib ulandi');
        if (Array.isArray(data.players)) {
          setMyColor((curColor) => {
            const opp = data.players.find((p: { name: string; color: string }) => p.color !== curColor);
            if (opp?.name) setOpponentName(decodeURIComponent(opp.name));
            return curColor;
          });
        }
      } else if (data.type === 'move') {
        cb.onOpponentMove(data);
      } else if (data.type === 'resign') {
        cb.onOpponentResign?.(data.color);
      } else if (data.type === 'draw_offer') {
        cb.onDrawOffer?.(decodeURIComponent(data.fromName || 'Raqib'));
      } else if (data.type === 'draw_accept') {
        cb.onDrawAccept?.();
      } else if (data.type === 'draw_decline') {
        cb.onDrawDecline?.();
      } else if (data.type === 'rematch') {
        cb.onRematch?.();
      }
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [roomId, enabled]);

  const sendMove = useCallback((from: string, to: string, san: string, promotion = 'q') => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'move', from, to, san, promotion }));
    }
  }, []);

  const sendResign = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'resign' }));
    }
  }, []);

  const sendDrawOffer = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'draw_offer' }));
    }
  }, []);

  const sendDrawAccept = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'draw_accept' }));
    }
  }, []);

  const sendDrawDecline = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'draw_decline' }));
    }
  }, []);

  const sendRematch = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'rematch' }));
    }
  }, []);

  const sendGameOver = useCallback(
    (summary: {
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
    },
    []
  );

  return {
    myColor,
    status,
    opponentJoined,
    opponentName,
    botUsername,
    sendMove,
    sendResign,
    sendDrawOffer,
    sendDrawAccept,
    sendDrawDecline,
    sendRematch,
    sendGameOver,
  };
}


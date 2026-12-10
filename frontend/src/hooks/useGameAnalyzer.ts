import { useState, useRef, useEffect, useCallback } from 'react';
import { Chess } from 'chess.js';
import { StockfishEngine, PositionEval } from '../engine/stockfishEngine';
import {
  classifyMove,
  evalToWinProbability,
  calculateMoveAccuracy,
  EngineEval,
  MoveRating,
} from '../engine/moveClassifier';

export interface AnalyzedMove {
  moveNumber: number;
  color: 'w' | 'b';
  san: string;
  uci: string;
  from: string;
  to: string;
  fenAfter: string;
  rating: MoveRating;
  bestMoveUci: string;
  evalWhiteCp: number;
  mateWhite?: number;
  accuracy: number;
}

export interface ReviewSummary {
  whiteAccuracy: number;
  blackAccuracy: number;
  counts: Record<MoveRating, number>;
}

function invertEval(ev: EngineEval): EngineEval {
  return {
    uci: ev.uci,
    cp: ev.cp !== undefined ? -ev.cp : undefined,
    mate: ev.mate !== undefined ? -ev.mate : undefined,
  };
}

export function useGameAnalyzer() {
  const engineRef = useRef<StockfishEngine | null>(null);
  const isCancelledRef = useRef(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<AnalyzedMove[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);

  useEffect(() => {
    return () => {
      isCancelledRef.current = true;
      engineRef.current?.terminate();
    };
  }, []);

  const analyzePgn = useCallback(async (pgn: string, depth = 13) => {
    isCancelledRef.current = false;
    setIsAnalyzing(true);
    setProgress(0);
    setResults([]);
    setSummary(null);

    if (!engineRef.current) {
      engineRef.current = new StockfishEngine();
    }
    const engine = engineRef.current;

    const chess = new Chess();
    chess.loadPgn(pgn);
    const history = chess.history({ verbose: true });

    const replay = new Chess();
    const fens: string[] = [replay.fen()];
    for (const move of history) {
      replay.move(move);
      fens.push(replay.fen());
    }

    const positionEvals: PositionEval[] = [];
    for (let i = 0; i < fens.length; i++) {
      if (isCancelledRef.current) return;

      const tempChess = new Chess(fens[i]);
      if (tempChess.isCheckmate()) {
        positionEvals.push({ bestMove: { uci: '', mate: -1 } });
      } else if (tempChess.isDraw() || tempChess.isStalemate()) {
        positionEvals.push({ bestMove: { uci: '', cp: 0 } });
      } else {
        const evalRes = await engine.evaluatePosition(fens[i], depth);
        positionEvals.push(evalRes);
      }

      setProgress(Math.round(((i + 1) / fens.length) * 100));
    }

    const analyzedMoves: AnalyzedMove[] = [];
    const counts: Record<MoveRating, number> = {
      brilliant: 0,
      great: 0,
      best: 0,
      excellent: 0,
      good: 0,
      inaccuracy: 0,
      mistake: 0,
      blunder: 0,
    };

    let whiteAccSum = 0;
    let whiteMoves = 0;
    let blackAccSum = 0;
    let blackMoves = 0;

    for (let i = 0; i < history.length; i++) {
      const move = history[i];
      const fenBefore = fens[i];
      const fenAfter = fens[i + 1];

      const uci = move.from + move.to + (move.promotion ?? '');
      const beforeEval = positionEvals[i];
      const afterEval = positionEvals[i + 1];

      const bestMove = beforeEval.bestMove ?? { uci, cp: 0 };
      const secondBestMove = beforeEval.secondBestMove;
      const evalAfterPlayed: EngineEval = afterEval.bestMove
        ? invertEval(afterEval.bestMove)
        : { uci: '', cp: 0 };

      const rating = classifyMove({
        fenBefore,
        playedUci: uci,
        bestMove,
        secondBestMove,
        evalAfterPlayed,
      });

      counts[rating]++;

      const wpBefore = evalToWinProbability(bestMove);
      const wpAfter = evalToWinProbability(evalAfterPlayed);
      const moveAcc = calculateMoveAccuracy(wpBefore, wpAfter);

      if (move.color === 'w') {
        whiteAccSum += moveAcc;
        whiteMoves++;
      } else {
        blackAccSum += moveAcc;
        blackMoves++;
      }

      const rawCp =
        evalAfterPlayed.mate !== undefined
          ? evalAfterPlayed.mate > 0
            ? 1000
            : -1000
          : evalAfterPlayed.cp ?? 0;

      const evalWhiteCp = move.color === 'w' ? rawCp : -rawCp;
      const mateWhite =
        evalAfterPlayed.mate !== undefined
          ? move.color === 'w'
            ? evalAfterPlayed.mate
            : -evalAfterPlayed.mate
          : undefined;

      analyzedMoves.push({
        moveNumber: Math.floor(i / 2) + 1,
        color: move.color,
        san: move.san,
        uci,
        from: move.from,
        to: move.to,
        fenAfter,
        rating,
        bestMoveUci: bestMove.uci,
        evalWhiteCp,
        mateWhite,
        accuracy: Number(moveAcc.toFixed(1)),
      });
    }

    setResults(analyzedMoves);
    setSummary({
      whiteAccuracy: whiteMoves ? Number((whiteAccSum / whiteMoves).toFixed(1)) : 0,
      blackAccuracy: blackMoves ? Number((blackAccSum / blackMoves).toFixed(1)) : 0,
      counts,
    });
    setIsAnalyzing(false);
  }, []);

  const cancelAnalysis = useCallback(() => {
    isCancelledRef.current = true;
    engineRef.current?.stop();
    setIsAnalyzing(false);
  }, []);

  return { analyzePgn, cancelAnalysis, isAnalyzing, progress, results, summary };
}

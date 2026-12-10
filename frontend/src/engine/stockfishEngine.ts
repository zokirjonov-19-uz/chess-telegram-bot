import { EngineEval } from './moveClassifier';

export interface PositionEval {
  bestMove?: EngineEval;
  secondBestMove?: EngineEval;
}

export type BotDifficulty = 'easy' | 'medium' | 'hard' | 'master';

const BOT_LEVEL_CONFIG: Record<
  BotDifficulty,
  { skill: number; depth: number; movetime: number }
> = {
  easy: { skill: 1, depth: 2, movetime: 150 },
  medium: { skill: 6, depth: 5, movetime: 300 },
  hard: { skill: 12, depth: 9, movetime: 500 },
  master: { skill: 20, depth: 14, movetime: 800 },
};

export class StockfishEngine {
  private worker: Worker;
  private isReady = false;
  private readyPromise: Promise<void>;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(workerPath = '/stockfish/stockfish-nnue-16-single.js') {
    this.worker = new Worker(workerPath);

    this.readyPromise = new Promise((resolve) => {
      const onInitMessage = (e: MessageEvent<string>) => {
        const line = typeof e.data === 'string' ? e.data : '';
        if (line === 'uciok') {
          this.worker.postMessage('setoption name MultiPV value 2');
          this.worker.postMessage('isready');
        } else if (line === 'readyok') {
          this.isReady = true;
          this.worker.removeEventListener('message', onInitMessage);
          resolve();
        }
      };

      this.worker.addEventListener('message', onInitMessage);
      this.worker.postMessage('uci');
    });
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = this.queue.then(task, task);
    this.queue = next.catch(() => {});
    return next;
  }

  public async waitReady(): Promise<void> {
    if (!this.isReady) {
      await this.readyPromise;
    }
  }

  public getBotMove(
    fen: string,
    difficulty: BotDifficulty = 'medium'
  ): Promise<string> {
    return this.enqueue(async () => {
      await this.waitReady();
      const cfg = BOT_LEVEL_CONFIG[difficulty];

      return new Promise<string>((resolve) => {
        const onMessage = (e: MessageEvent<string>) => {
          const line = typeof e.data === 'string' ? e.data : '';
          if (line.startsWith('bestmove')) {
            this.worker.removeEventListener('message', onMessage);
            const parts = line.split(' ');
            resolve(parts[1] || '');
          }
        };

        this.worker.addEventListener('message', onMessage);
        this.worker.postMessage('setoption name MultiPV value 1');
        this.worker.postMessage(`setoption name Skill Level value ${cfg.skill}`);
        this.worker.postMessage(`position fen ${fen}`);
        this.worker.postMessage(`go depth ${cfg.depth} movetime ${cfg.movetime}`);
      });
    });
  }

  /**
   * Admin Auto-Play uchun maksimal kuchda tezkor eng yaxshi yurish (MultiPV=1, Skill=20)
   */
  public getBestMove(
    fen: string,
    depth = 13,
    movetime = 550
  ): Promise<string> {
    return this.enqueue(async () => {
      await this.waitReady();

      return new Promise<string>((resolve) => {
        const onMessage = (e: MessageEvent<string>) => {
          const line = typeof e.data === 'string' ? e.data : '';
          if (line.startsWith('bestmove')) {
            this.worker.removeEventListener('message', onMessage);
            const parts = line.split(' ');
            resolve(parts[1] || '');
          }
        };

        this.worker.addEventListener('message', onMessage);
        this.worker.postMessage('setoption name MultiPV value 1');
        this.worker.postMessage('setoption name Skill Level value 20');
        this.worker.postMessage(`position fen ${fen}`);
        this.worker.postMessage(`go depth ${depth} movetime ${movetime}`);
      });
    });
  }

  public evaluatePosition(fen: string, depth = 12): Promise<PositionEval> {
    return this.enqueue(async () => {
      await this.waitReady();

      return new Promise<PositionEval>((resolve) => {
        let bestMove: EngineEval | undefined;
        let secondBestMove: EngineEval | undefined;

        const onMessage = (e: MessageEvent<string>) => {
          const line = typeof e.data === 'string' ? e.data : '';

          if (
            line.startsWith('info depth') &&
            line.includes(' pv ') &&
            !line.includes('upperbound') &&
            !line.includes('lowerbound')
          ) {
            const parsed = this.parseInfoLine(line);
            if (parsed) {
              if (parsed.multipv === 1) bestMove = parsed.evalData;
              if (parsed.multipv === 2) secondBestMove = parsed.evalData;
            }
          }

          if (line.startsWith('bestmove')) {
            this.worker.removeEventListener('message', onMessage);
            resolve({ bestMove, secondBestMove });
          }
        };

        this.worker.addEventListener('message', onMessage);
        this.worker.postMessage('setoption name Skill Level value 20');
        this.worker.postMessage('setoption name MultiPV value 2');
        this.worker.postMessage(`position fen ${fen}`);
        this.worker.postMessage(`go depth ${depth}`);
      });
    });
  }

  private parseInfoLine(
    line: string
  ): { multipv: number; evalData: EngineEval } | null {
    const multipvMatch = line.match(/multipv (\d+)/);
    const scoreMatch = line.match(/score (cp|mate) (-?\d+)/);
    const pvMatch = line.match(/ pv ([a-h][1-8][a-h][1-8][qrbn]?)/);

    if (!scoreMatch || !pvMatch) return null;

    const multipv = multipvMatch ? parseInt(multipvMatch[1], 10) : 1;
    const scoreType = scoreMatch[1];
    const scoreValue = parseInt(scoreMatch[2], 10);

    return {
      multipv,
      evalData: {
        uci: pvMatch[1],
        cp: scoreType === 'cp' ? scoreValue : undefined,
        mate: scoreType === 'mate' ? scoreValue : undefined,
      },
    };
  }

  public stop(): void {
    this.worker.postMessage('stop');
  }

  public terminate(): void {
    this.worker.terminate();
  }
}


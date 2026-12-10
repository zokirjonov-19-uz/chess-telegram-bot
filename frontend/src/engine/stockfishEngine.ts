import { EngineEval } from './moveClassifier';

export interface PositionEval {
  bestMove?: EngineEval;
  secondBestMove?: EngineEval;
}

export class StockfishEngine {
  private worker: Worker;
  private isReady = false;
  private readyPromise: Promise<void>;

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

  public async waitReady(): Promise<void> {
    if (!this.isReady) {
      await this.readyPromise;
    }
  }

  public async evaluatePosition(fen: string, depth = 13): Promise<PositionEval> {
    await this.waitReady();

    return new Promise((resolve) => {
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
      this.worker.postMessage(`position fen ${fen}`);
      this.worker.postMessage(`go depth ${depth}`);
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

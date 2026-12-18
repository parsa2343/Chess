import { Chess } from 'chess.js';

const MATE_SCORE = 50000;

class StockfishEngine {
  constructor() {
    this.worker = null;
    this.readyPromise = null;
    this.failed = false;
    this.currentSkill = 20;
    this.queue = Promise.resolve();
    this.lineListeners = new Set();
  }

  init() {
    if (this.failed) return Promise.reject(new Error('Stockfish unavailable'));
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise((resolve, reject) => {
      if (typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') {
        this.failed = true;
        reject(new Error('Web Workers or WebAssembly unavailable'));
        return;
      }

      const timeout = setTimeout(() => {
        this.failed = true;
        if (this.worker) {
          this.worker.terminate();
          this.worker = null;
        }
        reject(new Error('Stockfish startup timed out'));
      }, 8000);

      try {
        const workerUrl = new URL('./stockfish/stockfish.wasm.js', window.location.href).href;
        const w = new Worker(workerUrl);
        this.worker = w;

        let gotUciOk = false;
        let initialized = false;

        w.onmessage = (e) => {
          const line = typeof e.data === 'string' ? e.data.trim() : '';
          if (!line) return;

          if (!gotUciOk && line === 'uciok') {
            gotUciOk = true;
            w.postMessage('setoption name Hash value 16');
            w.postMessage('setoption name Skill Level value 20');
            w.postMessage('isready');
            return;
          }

          if (gotUciOk && !initialized && line === 'readyok') {
            initialized = true;
            clearTimeout(timeout);
            resolve(w);
            return;
          }

          for (const fn of this.lineListeners) {
            fn(line);
          }
        };

        w.onerror = (err) => {
          clearTimeout(timeout);
          this.failed = true;
          this.worker = null;
          reject(err || new Error('Stockfish worker error'));
        };

        w.postMessage('uci');
      } catch (err) {
        clearTimeout(timeout);
        this.failed = true;
        reject(err);
      }
    });

    return this.readyPromise;
  }

  waitFor(predicate, timeoutMs = 6000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.lineListeners.delete(handler);
        reject(new Error('Stockfish command timed out'));
      }, timeoutMs);

      const handler = (line) => {
        if (predicate(line)) {
          clearTimeout(timer);
          this.lineListeners.delete(handler);
          resolve(line);
        }
      };
      this.lineListeners.add(handler);
    });
  }

  analyze(fen, { movetime = 140, maxDepth = 14, skillLevel = 20 } = {}) {
    const run = async () => {
      const chess = new Chess(fen);
      const turn = chess.turn();

      if (chess.isCheckmate()) {
        return {
          evalCp: turn === 'w' ? -MATE_SCORE : MATE_SCORE,
          mateIn: 0,
          bestMoveSan: null,
          bestMoveFrom: null,
          bestMoveTo: null,
          pv: [],
          depth: 0,
          engine: 'stockfish',
        };
      }
      if (chess.isDraw()) {
        return {
          evalCp: 0,
          mateIn: null,
          bestMoveSan: null,
          bestMoveFrom: null,
          bestMoveTo: null,
          pv: [],
          depth: 0,
          engine: 'stockfish',
        };
      }

      const w = await this.init();

      if (skillLevel !== this.currentSkill) {
        this.currentSkill = skillLevel;
        const readyWait = this.waitFor((l) => l === 'readyok', 3000);
        w.postMessage(`setoption name Skill Level value ${skillLevel}`);
        w.postMessage('isready');
        await readyWait;
      }

      let bestDepth = 0;
      let scoreCp = 0;
      let scoreMate = null;
      let pvUci = [];

      const onInfo = (line) => {
        if (!line.startsWith('info ')) return;
        const depthMatch = line.match(/\bdepth\s+(\d+)/);
        const cpMatch = line.match(/\bscore\s+cp\s+(-?\d+)/);
        const mateMatch = line.match(/\bscore\s+mate\s+(-?\d+)/);
        const pvMatch = line.match(/\bpv\s+(.+)$/);

        if (!depthMatch || (!cpMatch && !mateMatch)) return;
        const isBound = line.includes('upperbound') || line.includes('lowerbound');
        const d = Number(depthMatch[1]);
        if (isBound && d <= bestDepth) return;

        bestDepth = d;
        if (mateMatch) {
          scoreMate = Number(mateMatch[1]);
          scoreCp = scoreMate > 0 ? MATE_SCORE - Math.abs(scoreMate) : -(MATE_SCORE - Math.abs(scoreMate));
        } else if (cpMatch) {
          scoreMate = null;
          scoreCp = Number(cpMatch[1]);
        }
        if (pvMatch) {
          pvUci = pvMatch[1].trim().split(/\s+/).slice(0, 6);
        }
      };

      this.lineListeners.add(onInfo);
      let bestMoveLine = '';
      try {
        const donePromise = this.waitFor((l) => l.startsWith('bestmove '), Math.max(4000, movetime + 3000));
        w.postMessage(`position fen ${fen}`);
        if (maxDepth && movetime) {
          w.postMessage(`go depth ${maxDepth} movetime ${movetime}`);
        } else if (maxDepth) {
          w.postMessage(`go depth ${maxDepth}`);
        } else {
          w.postMessage(`go movetime ${movetime}`);
        }
        bestMoveLine = await donePromise;
      } finally {
        this.lineListeners.delete(onInfo);
      }

      const bestUci = bestMoveLine.split(/\s+/)[1];
      let bestMoveObj = null;
      if (bestUci && bestUci !== '(none)' && bestUci.length >= 4) {
        const from = bestUci.slice(0, 2);
        const to = bestUci.slice(2, 4);
        const promotion = bestUci.length > 4 ? bestUci[4] : undefined;
        bestMoveObj = chess.move({ from, to, promotion });
      }

      // Convert PV UCI moves to SAN
      const pvSan = [];
      const pvChess = new Chess(fen);
      for (const uci of pvUci) {
        if (uci.length < 4) break;
        try {
          const m = pvChess.move({
            from: uci.slice(0, 2),
            to: uci.slice(2, 4),
            promotion: uci.length > 4 ? uci[4] : undefined,
          });
          if (!m) break;
          pvSan.push(m.san);
        } catch {
          break;
        }
      }
      if (pvSan.length === 0 && bestMoveObj) {
        pvSan.push(bestMoveObj.san);
      }

      // Convert side-to-move score to White's perspective
      const whiteCp = turn === 'w' ? scoreCp : -scoreCp;
      let mateIn = null;
      if (scoreMate !== null) {
        mateIn = turn === 'w' ? scoreMate : -scoreMate;
      }

      return {
        evalCp: whiteCp,
        mateIn,
        bestMoveSan: bestMoveObj ? bestMoveObj.san : null,
        bestMoveFrom: bestMoveObj ? bestMoveObj.from : null,
        bestMoveTo: bestMoveObj ? bestMoveObj.to : null,
        pv: pvSan,
        depth: bestDepth,
        engine: 'stockfish',
      };
    };

    const next = this.queue.then(run, run);
    this.queue = next.catch(() => {});
    return next;
  }

  newGame() {
    if (this.worker && !this.failed) {
      this.worker.postMessage('ucinewgame');
    }
  }
}

export const stockfishEngine = new StockfishEngine();

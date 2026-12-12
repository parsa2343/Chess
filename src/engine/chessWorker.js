import { analyzePositionSync } from './searchCore.js';

self.onmessage = (e) => {
  const { id, type, payload } = e.data;
  if (type === 'analyze') {
    const result = analyzePositionSync(payload.fen, payload.options);
    self.postMessage({ id, type: 'result', result });
  } else if (type === 'reviewGame') {
    const { fens, timePerMove = 65 } = payload;
    const results = [];
    for (let i = 0; i < fens.length; i++) {
      const res = analyzePositionSync(fens[i], { maxDepth: 3, timeMs: timePerMove });
      results.push(res);
      self.postMessage({
        id,
        type: 'progress',
        completed: i + 1,
        total: fens.length,
        latest: res,
      });
    }
    self.postMessage({ id, type: 'complete', results });
  }
};

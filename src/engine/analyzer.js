import { Chess } from 'chess.js';
import ChessWorker from './chessWorker.js?worker';
import { analyzePositionSync } from './searchCore.js';

let worker = null;
let workerFailed = false;
let msgId = 0;
const pending = new Map();

function getWorker() {
  if (workerFailed) return null;
  if (!worker) {
    try {
      worker = new ChessWorker();
      worker.onmessage = (e) => {
        const { id, type, result, results, completed, total } = e.data;
        const entry = pending.get(id);
        if (!entry) return;
        if (type === 'progress' && entry.onProgress) {
          entry.onProgress(completed, total);
        } else if (type === 'result') {
          pending.delete(id);
          entry.resolve(result);
        } else if (type === 'complete') {
          pending.delete(id);
          entry.resolve(results);
        }
      };
      worker.onerror = () => {
        workerFailed = true;
        worker = null;
        for (const [, entry] of pending) {
          entry.reject(new Error('Worker failed'));
        }
        pending.clear();
      };
    } catch {
      workerFailed = true;
      return null;
    }
  }
  return worker;
}

async function reviewGameFallback(fens, timePerMove, onProgress) {
  const results = [];
  for (let i = 0; i < fens.length; i++) {
    const res = analyzePositionSync(fens[i], { maxDepth: 3, timeMs: timePerMove });
    results.push(res);
    if (onProgress) onProgress(i + 1, fens.length);
    await new Promise((r) => setTimeout(r, 0));
  }
  return results;
}

export async function analyzePosition(fen, options = { maxDepth: 3, timeMs: 120 }) {
  const w = getWorker();
  if (!w) return analyzePositionSync(fen, options);
  try {
    return await new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      w.postMessage({ id, type: 'analyze', payload: { fen, options } });
    });
  } catch {
    return analyzePositionSync(fen, options);
  }
}

export async function reviewGamePositions(fens, timePerMove = 65, onProgress = null) {
  const w = getWorker();
  if (!w) return reviewGameFallback(fens, timePerMove, onProgress);
  try {
    return await new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject, onProgress });
      w.postMessage({ id, type: 'reviewGame', payload: { fens, timePerMove } });
    });
  } catch {
    return reviewGameFallback(fens, timePerMove, onProgress);
  }
}

// Convert centipawns (White's perspective) to White win % (0..100)
export function cpToWinPct(cp) {
  const clamped = Math.max(-2000, Math.min(2000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

export function formatEval(evalCp, mateIn) {
  if (mateIn !== null && mateIn !== undefined) {
    if (mateIn === 0) return 'Mate';
    return mateIn > 0 ? `M${mateIn}` : `-M${Math.abs(mateIn)}`;
  }
  const pawns = evalCp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0';
  return (pawns > 0 ? '+' : '') + pawns.toFixed(1);
}

function materialBalanceForMover(fen, moverColor) {
  const vals = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const boardPart = fen.split(' ')[0];
  let w = 0;
  let b = 0;
  for (const ch of boardPart) {
    const low = ch.toLowerCase();
    if (!vals[low]) continue;
    if (ch === ch.toUpperCase()) w += vals[low];
    else b += vals[low];
  }
  return moverColor === 'w' ? w - b : b - w;
}

// Classify move based on win% loss, tactical context, and material sacrifice
export function classifyMove({
  winLoss,
  playedSan,
  bestSan,
  ply,
  isCapture,
  evalBeforeForMover,
  evalAfterForMover,
  fenBefore,
  fenAfter,
  color,
  mateAfter,
}) {
  const bestHint = bestSan && bestSan !== playedSan ? ` ${bestSan} was stronger.` : '';
  const matBefore = fenBefore ? materialBalanceForMover(fenBefore, color) : 0;
  const matAfter = fenAfter ? materialBalanceForMover(fenAfter, color) : 0;
  const matDelta = matAfter - matBefore;

  if (ply < 6 && winLoss < 2.5) {
    return {
      key: 'book',
      label: 'Book',
      symbol: '📖',
      reason: `${playedSan} is standard opening theory, developing smoothly for the middlegame.`,
    };
  }

  if (playedSan === bestSan || winLoss <= 0.4) {
    // Brilliant: sacrifices material or plays a bold non-capturing strike that keeps a winning/strong edge
    if (ply >= 8 && matDelta <= 0 && !isCapture && evalAfterForMover >= 150 && evalBeforeForMover < evalAfterForMover - 40) {
      return {
        key: 'brilliant',
        label: 'Brilliant',
        symbol: '!!',
        reason: `Brilliant! ${playedSan} is a bold tactical strike that seizes a decisive advantage.`,
      };
    }
    // Great: finds a forced mate or swings a critical position
    if (playedSan.includes('#') || (mateAfter !== null && mateAfter !== undefined && Math.abs(mateAfter) <= 3)) {
      return {
        key: 'great',
        label: 'Great',
        symbol: '!',
        reason: `Great move! ${playedSan} creates an unstoppable mating threat.`,
      };
    }
    if (ply >= 8 && evalBeforeForMover <= 80 && evalAfterForMover >= 140) {
      return {
        key: 'great',
        label: 'Great',
        symbol: '!',
        reason: `Great find! ${playedSan} turns a tense position into a clear advantage.`,
      };
    }
    return {
      key: 'best',
      label: 'Best',
      symbol: '★',
      reason: `${playedSan} is the top engine choice, maintaining maximum pressure.`,
    };
  }

  if (winLoss <= 2.0) {
    return {
      key: 'excellent',
      label: 'Excellent',
      symbol: '!',
      reason: `${playedSan} is nearly as strong as the best move, keeping the position solid.`,
    };
  }
  if (winLoss <= 5.5) {
    return {
      key: 'good',
      label: 'Good',
      symbol: '✓',
      reason: `${playedSan} is a solid, playable move with minimal evaluation loss.${bestHint}`,
    };
  }
  if (winLoss <= 11.0) {
    return {
      key: 'inaccuracy',
      label: 'Inaccuracy',
      symbol: '?!',
      reason: `${playedSan} slightly weakens your position (-${Math.round(winLoss)}% win chance).${bestHint}`,
    };
  }
  if (winLoss <= 21.0) {
    return {
      key: 'mistake',
      label: 'Mistake',
      symbol: '?',
      reason: `${playedSan} gives away significant advantage (-${Math.round(winLoss)}% win chance).${bestHint}`,
    };
  }
  return {
    key: 'blunder',
    label: 'Blunder',
    symbol: '??',
    reason: `${playedSan} is a critical blunder (-${Math.round(winLoss)}% win chance), dropping material or allowing a strong attack.${bestHint}`,
  };
}

export function moveAccuracyFromWinLoss(winLoss) {
  const loss = Math.max(0, winLoss);
  return Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669));
}

export function parsePgnGame(rawInput) {
  const text = rawInput.trim();
  if (!text) throw new Error('Please paste a PGN or Chess.com game code.');

  const chess = new Chess();
  // chess.js loadPgn handles Chess.com PGNs with headers & comments
  chess.loadPgn(text);

  const headers = chess.getHeaders();
  const history = chess.history({ verbose: true });

  if (history.length === 0) {
    throw new Error('No moves found in the PGN. Make sure you copied the full PGN from Chess.com.');
  }

  // Rebuild positions step by step
  const replay = new Chess();
  const fens = [replay.fen()];
  const moves = [];

  for (let i = 0; i < history.length; i++) {
    const m = history[i];
    const fenBefore = replay.fen();
    replay.move(m);
    const fenAfter = replay.fen();
    fens.push(fenAfter);
    moves.push({
      ply: i,
      moveNumber: Math.floor(i / 2) + 1,
      color: m.color,
      san: m.san,
      from: m.from,
      to: m.to,
      captured: m.captured || null,
      promotion: m.promotion || null,
      fenBefore,
      fenAfter,
    });
  }

  return {
    headers: {
      white: headers.White || 'White',
      black: headers.Black || 'Black',
      whiteElo: headers.WhiteElo || '?',
      blackElo: headers.BlackElo || '?',
      result: headers.Result || '*',
      event: headers.Event || 'Chess.com Game',
      date: headers.Date || headers.UTCDate || '',
      eco: headers.ECO || '',
      opening: headers.ECOUrl ? headers.ECOUrl.split('/').pop().replace(/-/g, ' ') : (headers.Opening || ''),
      link: headers.Link || headers.Site || '',
    },
    fens,
    moves,
    pgn: text,
  };
}

export async function runFullGameReview(parsedGame, onProgress) {
  const { fens, moves, headers } = parsedGame;
  const evals = await reviewGamePositions(fens, 105, onProgress);

  const analyzedMoves = [];
  const counts = {
    w: { brilliant: 0, great: 0, best: 0, excellent: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0, book: 0 },
    b: { brilliant: 0, great: 0, best: 0, excellent: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0, book: 0 },
  };
  const accList = { w: [], b: [] };

  for (let i = 0; i < moves.length; i++) {
    const move = moves[i];
    const before = evals[i];
    const after = evals[i + 1];

    const whiteWinBefore = cpToWinPct(before.evalCp);
    const whiteWinAfter = cpToWinPct(after.evalCp);

    const moverWinBefore = move.color === 'w' ? whiteWinBefore : 100 - whiteWinBefore;
    const moverWinAfter = move.color === 'w' ? whiteWinAfter : 100 - whiteWinAfter;
    const winLoss = Math.max(0, moverWinBefore - moverWinAfter);

    const evalBeforeForMover = move.color === 'w' ? before.evalCp : -before.evalCp;
    const evalAfterForMover = move.color === 'w' ? after.evalCp : -after.evalCp;

    const classification = classifyMove({
      winLoss,
      playedSan: move.san,
      bestSan: before.bestMoveSan,
      ply: move.ply,
      isCapture: Boolean(move.captured),
      evalBeforeForMover,
      evalAfterForMover,
      fenBefore: move.fenBefore,
      fenAfter: move.fenAfter,
      color: move.color,
      mateAfter: after.mateIn,
    });

    counts[move.color][classification.key] = (counts[move.color][classification.key] || 0) + 1;
    if (classification.key !== 'book') {
      accList[move.color].push(moveAccuracyFromWinLoss(winLoss));
    }

    analyzedMoves.push({
      ...move,
      evalBefore: before,
      evalAfter: after,
      whiteWinBefore,
      whiteWinAfter,
      winLoss,
      classification,
      bestMoveSan: before.bestMoveSan,
      bestMoveFrom: before.bestMoveFrom,
      bestMoveTo: before.bestMoveTo,
      pv: before.pv,
    });
  }

  const avg = (arr) => (arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10 : 100);

  return {
    headers,
    fens,
    initialEval: evals[0],
    moves: analyzedMoves,
    summary: {
      whiteAccuracy: avg(accList.w),
      blackAccuracy: avg(accList.b),
      counts,
    },
  };
}

export function extractPuzzlesFromReview(review, sideFilter = 'both') {
  const puzzles = [];
  const { moves, headers } = review;

  for (const m of moves) {
    if (sideFilter !== 'both' && m.color !== sideFilter) continue;
    const isError = m.classification.key === 'blunder' || m.classification.key === 'mistake' || (m.classification.key === 'inaccuracy' && m.winLoss >= 8);
    if (!isError || !m.bestMoveSan || m.bestMoveSan === m.san) continue;

    // Build solution line from PV (or at least the best move)
    const solution = m.pv && m.pv.length > 0 ? m.pv.slice(0, 3) : [m.bestMoveSan];
    if (solution[0] !== m.bestMoveSan) {
      solution.unshift(m.bestMoveSan);
    }

    const sideName = m.color === 'w' ? 'White' : 'Black';
    puzzles.push({
      id: `game-${Date.now()}-${m.ply}-${Math.random().toString(36).slice(2, 6)}`,
      source: 'game',
      title: `${headers.white} vs ${headers.black} — Move ${m.moveNumber}`,
      theme: m.classification.key === 'blunder' ? 'Punish / Avoid Blunder' : 'Find the Best Move',
      difficulty: m.classification.key === 'blunder' ? 'Tactical' : 'Intermediate',
      rating: m.classification.key === 'blunder' ? 1250 : 1500,
      fen: m.fenBefore,
      turn: m.color,
      playedMoveSan: m.san,
      playedMoveFrom: m.from,
      playedMoveTo: m.to,
      bestMoveSan: m.bestMoveSan,
      solution,
      evalSwing: Math.round(m.winLoss),
      description: `In this game, ${sideName} played ${m.san} (${m.classification.label}, -${Math.round(m.winLoss)}% win prob). Find the strongest continuation instead!`,
      createdAt: new Date().toISOString(),
    });
  }

  return puzzles;
}

// Fetch recent games from Chess.com public API by username
export async function fetchChessComUserGames(username) {
  const clean = username.trim().toLowerCase();
  if (!clean) throw new Error('Enter a Chess.com username.');

  const archRes = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(clean)}/games/archives`);
  if (!archRes.ok) {
    throw new Error(`Could not find Chess.com user "${clean}" (HTTP ${archRes.status}).`);
  }
  const archData = await archRes.json();
  const archives = archData.archives || [];
  if (archives.length === 0) {
    throw new Error(`No public games found for "${clean}".`);
  }

  const latestUrl = archives[archives.length - 1];
  const gamesRes = await fetch(latestUrl);
  if (!gamesRes.ok) {
    throw new Error('Failed to fetch recent games from Chess.com.');
  }
  const gamesData = await gamesRes.json();
  const games = (gamesData.games || []).filter((g) => g.pgn).reverse().slice(0, 15);
  return games;
}

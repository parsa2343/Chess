import { Chess } from 'chess.js';

const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PST = {
  p: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 27, 27, 10,  5,  5],
    [0,  0,  0, 24, 24,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-22,-22, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0],
  ],
  n: [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50],
  ],
  b: [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  8, 12, 12,  8,  0,-10],
    [-10,  5,  5, 12, 12,  5,  5,-10],
    [-10,  0, 12, 12, 12, 12,  0,-10],
    [-10, 10, 10, 10, 10, 10, 10,-10],
    [-10,  5,  0,  0,  0,  0,  5,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20],
  ],
  r: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [6, 12, 12, 12, 12, 12, 12,  6],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [0,  0,  0,  6,  6,  0,  0,  0],
  ],
  q: [
    [-20,-10,-10, -5, -5,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5,  5,  5,  5,  0,-10],
    [-5,   0,  5,  5,  5,  5,  0, -5],
    [0,    0,  5,  5,  5,  5,  0, -5],
    [-10,  5,  5,  5,  5,  5,  0,-10],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-20,-10,-10, -5, -5,-10,-10,-20],
  ],
  k: [
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-20,-30,-30,-40,-40,-30,-30,-20],
    [-10,-20,-20,-20,-20,-20,-20,-10],
    [20,  20,  0,  0,  0,  0, 20, 20],
    [20,  30, 10,  0,  0, 10, 30, 20],
  ],
};

const MATE_SCORE = 50000;
const tt = new Map();
let searchDeadline = 0;
let searchAborted = false;
let nodesVisited = 0;

function evaluateBoard(chess) {
  const board = chess.board();
  let score = 0;
  let whiteBishops = 0;
  let blackBishops = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const val = PIECE_VALUES[piece.type];
      const pstRow = piece.color === 'w' ? r : 7 - r;
      const pstVal = PST[piece.type][pstRow][c];
      if (piece.color === 'w') {
        score += val + pstVal;
        if (piece.type === 'b') whiteBishops++;
      } else {
        score -= val + pstVal;
        if (piece.type === 'b') blackBishops++;
      }
    }
  }

  if (whiteBishops >= 2) score += 30;
  if (blackBishops >= 2) score -= 30;

  return chess.turn() === 'w' ? score : -score;
}

function scoreMove(move, ttMoveSan) {
  if (ttMoveSan && move.san === ttMoveSan) return 100000;
  let s = 0;
  if (move.captured) {
    s += 10000 + PIECE_VALUES[move.captured] * 10 - PIECE_VALUES[move.piece];
  }
  if (move.promotion) {
    s += 9000 + PIECE_VALUES[move.promotion];
  }
  if (move.san.includes('+')) s += 400;
  return s;
}

function orderMoves(moves, ttMoveSan) {
  return moves
    .map((m) => ({ move: m, score: scoreMove(m, ttMoveSan) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.move);
}

function quiescence(chess, alpha, beta, depth = 0) {
  nodesVisited++;
  if ((nodesVisited & 511) === 0 && performance.now() > searchDeadline) {
    searchAborted = true;
    return 0;
  }

  if (chess.isCheckmate()) return -MATE_SCORE + 50;
  if (chess.isDraw()) return 0;

  const standPat = evaluateBoard(chess);
  if (depth >= 3) return standPat;
  if (standPat >= beta) return beta;
  if (alpha < standPat) alpha = standPat;

  const captures = chess.moves({ verbose: true }).filter((m) => m.captured || m.promotion);
  const ordered = orderMoves(captures, null);

  for (const move of ordered) {
    chess.move(move);
    const score = -quiescence(chess, -beta, -alpha, depth + 1);
    chess.undo();
    if (searchAborted) return 0;
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(chess, depth, alpha, beta, ply) {
  nodesVisited++;
  if ((nodesVisited & 511) === 0 && performance.now() > searchDeadline) {
    searchAborted = true;
    return 0;
  }

  if (chess.isCheckmate()) return -MATE_SCORE + ply;
  if (chess.isDraw()) return 0;

  if (depth <= 0) {
    return quiescence(chess, alpha, beta, 0);
  }

  const key = chess.fen();
  const cached = tt.get(key);
  if (cached && cached.depth >= depth) {
    if (cached.flag === 'EXACT') return cached.score;
    if (cached.flag === 'LOWER' && cached.score > alpha) alpha = cached.score;
    else if (cached.flag === 'UPPER' && cached.score < beta) beta = cached.score;
    if (alpha >= beta) return cached.score;
  }

  const moves = orderMoves(chess.moves({ verbose: true }), cached?.bestSan);
  if (moves.length === 0) return 0;

  const origAlpha = alpha;
  let bestScore = -Infinity;
  let bestSan = moves[0].san;

  for (const move of moves) {
    chess.move(move);
    const score = -negamax(chess, depth - 1, -beta, -alpha, ply + 1);
    chess.undo();
    if (searchAborted) return 0;

    if (score > bestScore) {
      bestScore = score;
      bestSan = move.san;
    }
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }

  let flag = 'EXACT';
  if (bestScore <= origAlpha) flag = 'UPPER';
  else if (bestScore >= beta) flag = 'LOWER';

  if (tt.size > 30000) tt.clear();
  tt.set(key, { depth, score: bestScore, flag, bestSan });

  return bestScore;
}

function extractPV(fen, maxLen = 5) {
  const chess = new Chess(fen);
  const pv = [];
  const seen = new Set();
  for (let i = 0; i < maxLen; i++) {
    const key = chess.fen();
    if (seen.has(key)) break;
    seen.add(key);
    const entry = tt.get(key);
    if (!entry || !entry.bestSan) break;
    const m = chess.move(entry.bestSan);
    if (!m) break;
    pv.push(m.san);
  }
  return pv;
}

export function analyzePositionSync(fen, { maxDepth = 3, timeMs = 65 } = {}) {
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
    };
  }

  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 1) {
    const only = legalMoves[0];
    chess.move(only);
    const staticScore = -evaluateBoard(chess);
    const whiteCp = turn === 'w' ? staticScore : -staticScore;
    return {
      evalCp: whiteCp,
      mateIn: null,
      bestMoveSan: only.san,
      bestMoveFrom: only.from,
      bestMoveTo: only.to,
      pv: [only.san],
      depth: 1,
    };
  }

  searchDeadline = performance.now() + timeMs;
  searchAborted = false;
  nodesVisited = 0;

  let bestMove = legalMoves[0];
  let bestScore = 0;
  let completedDepth = 0;

  for (let depth = 1; depth <= maxDepth; depth++) {
    let alpha = -Infinity;
    const beta = Infinity;
    let currentBest = null;
    let currentBestScore = -Infinity;

    const ordered = orderMoves(legalMoves, bestMove.san);
    for (const move of ordered) {
      chess.move(move);
      const score = -negamax(chess, depth - 1, -beta, -alpha, 1);
      chess.undo();
      if (searchAborted) break;

      if (score > currentBestScore) {
        currentBestScore = score;
        currentBest = move;
      }
      if (score > alpha) alpha = score;
    }

    if (searchAborted) break;
    if (currentBest) {
      bestMove = currentBest;
      bestScore = currentBestScore;
      completedDepth = depth;
      tt.set(fen, { depth, score: bestScore, flag: 'EXACT', bestSan: bestMove.san });
      if (Math.abs(bestScore) > MATE_SCORE - 100) break;
    }
  }

  const whiteCp = turn === 'w' ? bestScore : -bestScore;
  let mateIn = null;
  if (Math.abs(whiteCp) > MATE_SCORE - 200) {
    const plies = MATE_SCORE - Math.abs(whiteCp);
    const movesToMate = Math.max(1, Math.ceil(plies / 2));
    mateIn = whiteCp > 0 ? movesToMate : -movesToMate;
  }

  const pv = extractPV(fen, 5);
  if (pv.length === 0 && bestMove) pv.push(bestMove.san);

  return {
    evalCp: whiteCp,
    mateIn,
    bestMoveSan: bestMove.san,
    bestMoveFrom: bestMove.from,
    bestMoveTo: bestMove.to,
    pv,
    depth: completedDepth,
  };
}

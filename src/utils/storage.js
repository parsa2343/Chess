const KEYS = {
  GAME_PUZZLES: 'chess_study_game_puzzles_v1',
  PUZZLE_STATS: 'chess_study_puzzle_stats_v1',
  OPENING_PROGRESS: 'chess_study_opening_progress_v1',
  PREFS: 'chess_study_prefs_v1',
  ANALYZED_GAMES: 'chess_study_analyzed_games_v1',
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function getSavedGamePuzzles() {
  return safeRead(KEYS.GAME_PUZZLES, []);
}

export function saveGamePuzzles(newPuzzles) {
  const existing = getSavedGamePuzzles();
  const seen = new Set(existing.map((p) => `${p.fen}|${p.bestMoveSan}`));
  const merged = [...existing];
  let added = 0;
  for (const p of newPuzzles) {
    const sig = `${p.fen}|${p.bestMoveSan}`;
    if (!seen.has(sig)) {
      seen.add(sig);
      merged.unshift(p);
      added++;
    }
  }
  safeWrite(KEYS.GAME_PUZZLES, merged.slice(0, 100));
  return { total: merged.length, added };
}

export function deleteGamePuzzle(id) {
  const updated = getSavedGamePuzzles().filter((p) => p.id !== id);
  safeWrite(KEYS.GAME_PUZZLES, updated);
  return updated;
}

export function getPuzzleStats() {
  return safeRead(KEYS.PUZZLE_STATS, {
    rating: 1200,
    streak: 0,
    bestStreak: 0,
    solvedIds: [],
  });
}

export function recordPuzzleResult(puzzleId, solved, puzzleRating = 1300) {
  const stats = getPuzzleStats();
  const solvedSet = new Set(stats.solvedIds || []);
  if (solved) {
    solvedSet.add(puzzleId);
    stats.streak = (stats.streak || 0) + 1;
    stats.bestStreak = Math.max(stats.bestStreak || 0, stats.streak);
    const delta = Math.max(8, Math.round(18 + (puzzleRating - stats.rating) * 0.04));
    stats.rating = Math.min(2800, stats.rating + delta);
  } else {
    stats.streak = 0;
    stats.rating = Math.max(600, stats.rating - 12);
  }
  stats.solvedIds = Array.from(solvedSet);
  safeWrite(KEYS.PUZZLE_STATS, stats);
  return stats;
}

export function getOpeningProgress() {
  return safeRead(KEYS.OPENING_PROGRESS, { masteredIds: [] });
}

export function markVariationMastered(variationId) {
  const prog = getOpeningProgress();
  const set = new Set(prog.masteredIds || []);
  set.add(variationId);
  prog.masteredIds = Array.from(set);
  safeWrite(KEYS.OPENING_PROGRESS, prog);
  return prog;
}

export function getPrefs() {
  return safeRead(KEYS.PREFS, { boardTheme: 'walnut', muted: false, defaultChessComUser: '' });
}

export function savePrefs(partial) {
  const next = { ...getPrefs(), ...partial };
  safeWrite(KEYS.PREFS, next);
  return next;
}

export function getAnalyzedGames() {
  return safeRead(KEYS.ANALYZED_GAMES, []);
}

export function saveAnalyzedGame(parsedGame, review) {
  const existing = getAnalyzedGames();
  const sig = `${review.headers.white}|${review.headers.black}|${review.headers.date}|${review.moves.length}`;
  const filtered = existing.filter((g) => g.sig !== sig);
  const entry = {
    id: `reviewed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sig,
    savedAt: new Date().toISOString(),
    pgn: parsedGame.pgn,
    parsedGame,
    review,
  };
  const updated = [entry, ...filtered].slice(0, 20);
  safeWrite(KEYS.ANALYZED_GAMES, updated);
  return updated;
}

export function deleteAnalyzedGame(id) {
  const updated = getAnalyzedGames().filter((g) => g.id !== id);
  safeWrite(KEYS.ANALYZED_GAMES, updated);
  return updated;
}

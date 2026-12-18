import { Chess } from 'chess.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { PUZZLE_BOXES } from '../data/puzzles.js';
import { playChessSound } from '../utils/sound.js';
import {
  deleteGamePuzzle,
  getPuzzleStats,
  getSavedGamePuzzles,
  recordPuzzleResult,
} from '../utils/storage.js';

const PIECE_NAMES = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

const COACH_QUOTES = [
  'Never skip Puzzle day! Every step mixes a new tactical motif.',
  'Look for checks, captures, and threats before making your move.',
  'Consistency builds pattern recognition—keep that streak alive!',
  'Calculate one move deeper than your opponent expects.',
];

// Interleave boxes round-robin so every puzzle on the Path varies in theme
function buildVariedPath() {
  const path = [];
  const maxLen = Math.max(...PUZZLE_BOXES.map((b) => b.puzzles.length));
  for (let i = 0; i < maxLen; i++) {
    for (const box of PUZZLE_BOXES) {
      if (box.puzzles[i]) {
        path.push(box.puzzles[i]);
      }
    }
  }
  return path;
}

const VARIED_PATH = buildVariedPath();

export class PuzzlesPage {
  constructor(root, { initialFilter = 'path', onPuzzleCountChange } = {}) {
    this.root = root;
    this.onPuzzleCountChange = onPuzzleCountChange;
    this.stats = getPuzzleStats();
    this.gamePuzzles = getSavedGamePuzzles();

    // 'path' (Chess.com-style trail) | 'boxes' (30-puzzle themed boxes) | 'solve' (active board)
    if (initialFilter === 'game') {
      this.viewMode = 'boxes';
      this.activeBoxId = 'box-game';
      this.sourceMode = 'boxes';
    } else {
      this.viewMode = 'path';
      this.activeBoxId = 'box-mate';
      this.sourceMode = 'path';
    }

    this.difficultyFilter = 'all';
    this.activePuzzle = null;
    this.chess = new Chess();
    this.stepIndex = 0;
    this.status = 'playing';
    this.feedback = '';
    this.hintLevel = 0;
    this.lastMove = null;
    this.hadMistakeOnCurrent = false;
    this.board = null;

    this.render();
  }

  destroy() {}

  getAllBoxes() {
    this.gamePuzzles = getSavedGamePuzzles();
    return [
      ...PUZZLE_BOXES,
      {
        id: 'box-game',
        title: 'My Game Puzzles',
        subtitle: 'Mistakes & missed tactics from your Chess.com reviews',
        skillRange: 'Personal',
        puzzles: this.gamePuzzles,
      },
    ];
  }

  getActiveBox() {
    const boxes = this.getAllBoxes();
    return boxes.find((b) => b.id === this.activeBoxId) || boxes[0];
  }

  getBoxPuzzles() {
    const box = this.getActiveBox();
    const puzzles = box ? box.puzzles : [];
    if (this.difficultyFilter === 'all') return puzzles;
    if (this.difficultyFilter === 'Advanced') {
      return puzzles.filter((p) => p.difficulty === 'Advanced' || p.difficulty === 'Master');
    }
    return puzzles.filter((p) => p.difficulty === this.difficultyFilter);
  }

  getNextPathIndex() {
    const solvedSet = new Set(this.stats.solvedIds || []);
    const idx = VARIED_PATH.findIndex((p) => !solvedSet.has(p.id));
    return idx === -1 ? 0 : idx;
  }

  loadPuzzle(puzzle, fromSource = this.sourceMode) {
    this.sourceMode = fromSource;
    this.viewMode = 'solve';
    this.activePuzzle = puzzle;
    this.chess = new Chess(puzzle.fen);
    this.stepIndex = 0;
    this.status = 'playing';
    this.feedback = `Find the best continuation for ${puzzle.turn === 'w' ? 'White' : 'Black'}.`;
    this.hintLevel = 0;
    this.lastMove = null;
    this.hadMistakeOnCurrent = false;
    this.render();
  }

  handleUserMove({ from, to, promotion }) {
    if (!this.activePuzzle || this.status === 'solved' || this.status === 'revealed') return;

    const expectedSan = this.activePuzzle.solution[this.stepIndex];
    const testChess = new Chess(this.chess.fen());
    const played = testChess.move({ from, to, promotion: promotion || 'q' });
    if (!played) return;

    const isMatch = played.san === expectedSan || (testChess.isCheckmate() && expectedSan.includes('#'));

    if (!isMatch) {
      playChessSound('error');
      this.status = 'wrong';
      this.feedback = `${played.san} doesn’t quite work here. Re-evaluate the opponent’s threats and try again.`;
      if (!this.hadMistakeOnCurrent) {
        this.hadMistakeOnCurrent = true;
        this.stats = recordPuzzleResult(this.activePuzzle.id, false, this.activePuzzle.rating);
      }
      this.render();
      return;
    }

    this.chess.move(played);
    this.lastMove = { from: played.from, to: played.to };
    this.hintLevel = 0;
    this.stepIndex++;

    if (played.san.includes('+') || played.san.includes('#')) playChessSound('check');
    else if (played.captured) playChessSound('capture');
    else playChessSound('move');

    if (this.stepIndex >= this.activePuzzle.solution.length) {
      this.status = 'solved';
      this.feedback = 'Puzzle solved! Clean calculation.';
      if (!this.hadMistakeOnCurrent) {
        this.stats = recordPuzzleResult(this.activePuzzle.id, true, this.activePuzzle.rating);
      }
      playChessSound('success');
      this.render();
      return;
    }

    this.status = 'playing';
    this.feedback = `Good move (${played.san})! Keep calculating…`;
    this.render();

    setTimeout(() => {
      if (!this.activePuzzle || this.status === 'revealed') return;
      const replySan = this.activePuzzle.solution[this.stepIndex];
      if (!replySan) return;
      const reply = this.chess.move(replySan);
      if (reply) {
        this.lastMove = { from: reply.from, to: reply.to };
        this.stepIndex++;
        if (reply.captured) playChessSound('capture');
        else playChessSound('move');
        this.feedback = `Opponent played ${reply.san}. What’s the follow-up?`;
        this.render();
      }
    }, 360);
  }

  showHint() {
    if (!this.activePuzzle || this.status === 'solved' || this.status === 'revealed') return;
    const expectedSan = this.activePuzzle.solution[this.stepIndex];
    if (!expectedSan) return;
    const temp = new Chess(this.chess.fen());
    const m = temp.move(expectedSan);
    if (!m) return;

    this.hintLevel = Math.min(2, this.hintLevel + 1);
    if (this.hintLevel === 1) {
      if (expectedSan.includes('+') || expectedSan.includes('#')) {
        this.feedback =
          'Think: Look closely at the enemy king. Is there a forcing check that restricts all legal replies?';
      } else if (m.captured) {
        this.feedback =
          'Think: Which enemy piece or defender is overloaded or vulnerable to a direct capture?';
      } else {
        this.feedback =
          'Think: Look for a quiet or attacking move that creates two simultaneous threats your opponent can’t both stop.';
      }
    } else {
      const pName = PIECE_NAMES[m.piece] || 'piece';
      this.feedback = `Nudge: Focus on how your ${pName} can enter the action with maximum tempo.`;
    }
    this.render();
  }

  revealSolution() {
    if (!this.activePuzzle) return;
    this.status = 'revealed';
    const temp = new Chess(this.activePuzzle.fen);
    const lines = [];
    for (const san of this.activePuzzle.solution) {
      const m = temp.move(san);
      if (m) lines.push(m.san);
    }
    this.chess = temp;
    this.feedback = `Solution: ${lines.join(' → ')}`;
    this.render();
  }

  nextPuzzle() {
    const list = this.sourceMode === 'path' ? VARIED_PATH : this.getBoxPuzzles();
    if (list.length === 0) return;
    const idx = list.findIndex((p) => p.id === this.activePuzzle?.id);
    const next = list[(idx + 1) % list.length];
    this.loadPuzzle(next, this.sourceMode);
  }

  renderPathView() {
    const solvedSet = new Set(this.stats.solvedIds || []);
    const currentIdx = this.getNextPathIndex();
    const level = Math.floor(solvedSet.size / 10) + 1;
    const levelProgress = (solvedSet.size % 10) * 10;
    const quote = COACH_QUOTES[solvedSet.size % COACH_QUOTES.length];

    // Show a window of 12 tiles around currentIdx
    const start = Math.max(0, currentIdx - 3);
    const end = Math.min(VARIED_PATH.length, start + 12);
    const visibleTiles = VARIED_PATH.slice(start, end);

    const pawnSvg = `<svg viewBox="0 0 45 45" class="path-pawn-svg">
      <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#58c488" stroke="#183626" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;

    this.root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Puzzles</h1>
          <p class="page-subtitle">Follow the Puzzle Path—each step mixes a fresh tactical motif, or switch to themed Puzzle Boxes.</p>
        </div>
        <div class="stats-strip">
          <div class="stat-pill">Level <span class="stat-val">${level}</span></div>
          <div class="stat-pill">Rating <span class="stat-val">${this.stats.rating}</span></div>
          <div class="stat-pill">Streak <span class="stat-val">🔥 ${this.stats.streak}</span></div>
        </div>
      </div>

      <div class="puzzle-path-card">
        <div class="path-coach-row">
          <div class="path-coach-avatar" aria-hidden="true">♛</div>
          <div class="path-coach-bubble">${quote}</div>
        </div>

        <div class="path-trail" id="path-trail" aria-label="Puzzle Progression Path">
          ${visibleTiles
            .map((p, offset) => {
              const globalIdx = start + offset;
              const isSolved = solvedSet.has(p.id);
              const isCurrent = globalIdx === currentIdx;
              const zigClass = offset % 2 === 1 ? 'zig-right' : 'zig-left';
              return `
                <button class="path-node ${isSolved ? 'is-solved' : ''} ${isCurrent ? 'is-current' : ''} ${zigClass}" data-path-idx="${globalIdx}" title="Puzzle #${globalIdx + 1} (${p.difficulty} • ${p.rating})">
                  ${
                    isCurrent
                      ? `<span class="path-pawn-3d" id="path-active-pawn"><span class="path-pawn-shadow"></span>${pawnSvg}</span>`
                      : ''
                  }
                  <span class="path-node-num">${isSolved ? '✓' : globalIdx + 1}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        <div class="path-footer">
          <div class="path-level-bar">
            <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.3rem;">
              <span>Level ${level} Progress</span>
              <span style="font-family: var(--font-mono); color: var(--accent-amber);">${solvedSet.size} / ${VARIED_PATH.length} solved</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${levelProgress}%;"></div>
            </div>
          </div>

          <div class="path-actions">
            <button class="btn" id="btn-open-boxes" title="Browse Puzzle Boxes &amp; My Game Puzzles">☰ Boxes</button>
            <button class="btn btn-primary path-solve-btn" id="btn-solve-next-path">
              Solve Puzzles
            </button>
          </div>
        </div>
      </div>
    `;

    // Center the current tile smoothly inside .path-trail
    const currentTile = this.root.querySelector('.path-node.is-current');
    if (currentTile) {
      currentTile.scrollIntoView({ block: 'center', behavior: 'instant' });
    }

    this.root.querySelector('#btn-solve-next-path')?.addEventListener('click', () => {
      this.loadPuzzle(VARIED_PATH[currentIdx], 'path');
    });

    this.root.querySelector('#btn-open-boxes')?.addEventListener('click', () => {
      this.viewMode = 'boxes';
      this.render();
    });

    this.root.querySelectorAll('[data-path-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.pathIdx);
        const targetPuzzle = VARIED_PATH[idx];
        if (!targetPuzzle) return;

        const pawn = this.root.querySelector('#path-active-pawn');
        if (pawn && idx !== currentIdx) {
          const pRect = pawn.getBoundingClientRect();
          const tRect = btn.getBoundingClientRect();
          const dx = tRect.left + tRect.width / 2 - (pRect.left + pRect.width / 2);
          const dy = tRect.top + 6 - (pRect.top + pRect.height / 2);
          pawn.style.animation = 'none';
          pawn.style.transition = 'transform 0.36s cubic-bezier(0.34, 1.56, 0.64, 1)';
          pawn.style.transform = `translate(${dx}px, ${dy - 14}px) scale(1.22)`;
          playChessSound('move');
          setTimeout(() => {
            this.loadPuzzle(targetPuzzle, 'path');
          }, 360);
        } else {
          this.loadPuzzle(targetPuzzle, 'path');
        }
      });
    });
  }

  renderBoxesView() {
    const boxes = this.getAllBoxes();
    const activeBox = this.getActiveBox();
    const list = this.getBoxPuzzles();
    const solvedSet = new Set(this.stats.solvedIds || []);

    this.root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Puzzle Boxes</h1>
          <p class="page-subtitle">30 verified puzzles per motif across skill levels, plus your personal Chess.com game mistakes.</p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <button class="btn btn-sm" id="btn-back-path">← Puzzle Path</button>
          <div class="stats-strip">
            <div class="stat-pill">Rating <span class="stat-val">${this.stats.rating}</span></div>
            <div class="stat-pill">Streak <span class="stat-val">🔥 ${this.stats.streak}</span></div>
          </div>
        </div>
      </div>

      <div class="box-selector-grid">
        ${boxes
          .map((box) => {
            const boxSolved = box.puzzles.filter((x) => solvedSet.has(x.id)).length;
            const isSelected = box.id === activeBox.id;
            return `<button class="puzzle-box-card ${isSelected ? 'active' : ''}" data-box-id="${box.id}">
              <div class="puzzle-box-top">
                <span class="puzzle-box-title">${box.title}</span>
                <span class="badge-class ${box.id === 'box-game' ? 'cls-inaccuracy' : 'cls-book'}">${boxSolved}/${box.puzzles.length}</span>
              </div>
              <div class="puzzle-box-sub">${box.subtitle}</div>
              <div class="puzzle-box-meta">${box.skillRange}</div>
            </button>`;
          })
          .join('')}
      </div>

      <div class="panel">
        <div class="panel-title">
          <span>${activeBox.title} (${list.length})</span>
          ${
            activeBox.id !== 'box-game'
              ? `<div class="segmented">
                  <button class="segmented-btn ${this.difficultyFilter === 'all' ? 'active' : ''}" data-diff="all">All</button>
                  <button class="segmented-btn ${this.difficultyFilter === 'Beginner' ? 'active' : ''}" data-diff="Beginner">Beginner</button>
                  <button class="segmented-btn ${this.difficultyFilter === 'Intermediate' ? 'active' : ''}" data-diff="Intermediate">Interm.</button>
                  <button class="segmented-btn ${this.difficultyFilter === 'Advanced' ? 'active' : ''}" data-diff="Advanced">Adv+</button>
                </div>`
              : ''
          }
        </div>

        ${
          list.length === 0
            ? `<div class="empty-state">
                ${
                  activeBox.id === 'box-game'
                    ? 'No puzzles in <strong>My Game Puzzles</strong> yet.<br/>Review a Chess.com game and click <strong>Turn Mistakes into Puzzles</strong> to populate your personal tactics deck!'
                    : 'No puzzles match this skill filter.'
                }
              </div>`
            : `<div class="item-list" style="max-height: 420px;">
                ${list
                  .map((item) => {
                    const isDone = solvedSet.has(item.id);
                    return `<div class="item-card" data-puzzle-id="${item.id}">
                      <div class="item-card-top">
                        <span>${isDone ? '✓ ' : ''}${item.title}</span>
                        <span style="display: flex; align-items: center; gap: 0.4rem;">
                          <span class="badge-class ${item.source === 'game' ? 'cls-inaccuracy' : 'cls-book'}">${item.difficulty}</span>
                          ${
                            item.source === 'game'
                              ? `<button class="btn btn-sm" data-delete-puzzle="${item.id}" title="Remove puzzle" style="padding: 0.1rem 0.4rem;">×</button>`
                              : ''
                          }
                        </span>
                      </div>
                      <div class="item-card-sub">
                        ${item.turn === 'w' ? 'White' : 'Black'} to move • Rating ${item.rating}
                        ${item.playedMoveSan ? ` • Played: ${item.playedMoveSan}` : ''}
                      </div>
                    </div>`;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `;

    this.root.querySelector('#btn-back-path')?.addEventListener('click', () => {
      this.viewMode = 'path';
      this.render();
    });

    this.root.querySelectorAll('[data-box-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeBoxId = btn.dataset.boxId;
        this.difficultyFilter = 'all';
        this.render();
      });
    });

    this.root.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.difficultyFilter = btn.dataset.diff;
        this.render();
      });
    });

    this.root.querySelectorAll('[data-puzzle-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-delete-puzzle]')) return;
        const found = this.getBoxPuzzles().find((x) => x.id === card.dataset.puzzleId);
        if (found) this.loadPuzzle(found, 'boxes');
      });
    });

    this.root.querySelectorAll('[data-delete-puzzle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteGamePuzzle(btn.dataset.deletePuzzle);
        if (this.onPuzzleCountChange) this.onPuzzleCountChange();
        this.render();
      });
    });
  }

  renderSolveView() {
    const solvedSet = new Set(this.stats.solvedIds || []);
    const p = this.activePuzzle;
    const orientation = p ? p.turn : 'w';
    const list = this.sourceMode === 'path' ? VARIED_PATH : this.getBoxPuzzles();
    const pathPos = this.sourceMode === 'path' ? VARIED_PATH.findIndex((x) => x.id === p?.id) + 1 : null;

    this.root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${pathPos ? `Puzzle Path #${pathPos}` : p?.title || 'Puzzle'}</h1>
          <p class="page-subtitle">${p ? `${p.theme} • ${p.difficulty} (${p.rating})` : ''}</p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
          <button class="btn btn-sm" id="btn-exit-solve">← ${this.sourceMode === 'path' ? 'Back to Path' : 'Back to Boxes'}</button>
          <div class="stats-strip">
            <div class="stat-pill">Rating <span class="stat-val">${this.stats.rating}</span></div>
            <div class="stat-pill">Streak <span class="stat-val">🔥 ${this.stats.streak}</span></div>
            <div class="stat-pill">Solved <span class="stat-val">${solvedSet.size}</span></div>
          </div>
        </div>
      </div>

      <div class="study-grid">
        <div class="board-column">
          <div class="player-strip">
            <span class="player-name">
              <span class="player-dot ${p ? p.turn : 'w'}"></span>
              ${p ? `${p.turn === 'w' ? 'White' : 'Black'} to Move` : ''}
            </span>
            <span class="player-elo">${p ? `${p.difficulty} • ${p.rating}` : ''}</span>
          </div>

          <div class="board-mount" id="puzzle-board-mount"></div>

          <div class="board-toolbar">
            <div class="nav-controls">
              <button class="btn btn-sm" id="btn-puzzle-hint" ${!p || this.status === 'solved' || this.status === 'revealed' || this.hintLevel >= 2 ? 'disabled' : ''}>
                ${this.hintLevel === 0 ? 'Hint' : this.hintLevel === 1 ? 'Nudge' : 'Hint Used'}
              </button>
              <button class="btn btn-sm" id="btn-puzzle-solution" ${!p || this.status === 'solved' ? 'disabled' : ''}>Show Solution</button>
              <button class="btn btn-sm" id="btn-puzzle-retry" ${!p ? 'disabled' : ''}>Retry</button>
            </div>
            <button class="btn btn-sm btn-primary" id="btn-puzzle-next" ${list.length < 2 ? 'disabled' : ''}>Next Puzzle →</button>
          </div>
        </div>

        <div>
          ${
            p
              ? `<div class="panel">
                  <div class="coach-box ${this.status === 'solved' ? 'is-good' : this.status === 'wrong' ? 'is-bad' : ''}">
                    <div class="coach-title">
                      <span>${p.title}</span>
                      <span class="badge-class ${p.source === 'game' ? 'cls-inaccuracy' : 'cls-book'}">
                        ${p.source === 'game' ? 'My Game' : p.difficulty}
                      </span>
                    </div>
                    <p class="coach-desc">${p.description}</p>
                  </div>
                  <div class="alert-inline ${this.status === 'solved' ? 'alert-success' : this.status === 'wrong' ? 'alert-error' : ''}" style="${this.status === 'playing' || this.status === 'revealed' ? 'background: var(--bg-elevated); border: 1px solid var(--border-subtle); color: var(--text-primary);' : ''}">
                    ${this.feedback}
                  </div>
                </div>`
              : ''
          }
        </div>
      </div>
    `;

    const mount = this.root.querySelector('#puzzle-board-mount');
    this.board = new ChessBoard(mount, {
      fen: this.chess.fen(),
      orientation,
      interactive: p && (this.status === 'playing' || this.status === 'wrong') ? p.turn : false,
      lastMove: this.lastMove,
      arrows: [],
      onMove: (mv) => this.handleUserMove(mv),
    });

    this.root.querySelector('#btn-exit-solve')?.addEventListener('click', () => {
      this.viewMode = this.sourceMode;
      this.render();
    });
    this.root.querySelector('#btn-puzzle-hint')?.addEventListener('click', () => this.showHint());
    this.root.querySelector('#btn-puzzle-solution')?.addEventListener('click', () => this.revealSolution());
    this.root.querySelector('#btn-puzzle-retry')?.addEventListener('click', () => {
      if (this.activePuzzle) this.loadPuzzle(this.activePuzzle, this.sourceMode);
    });
    this.root.querySelector('#btn-puzzle-next')?.addEventListener('click', () => this.nextPuzzle());
  }

  render() {
    if (this.viewMode === 'path') {
      this.renderPathView();
    } else if (this.viewMode === 'boxes') {
      this.renderBoxesView();
    } else {
      this.renderSolveView();
    }
  }
}

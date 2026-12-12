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

export class PuzzlesPage {
  constructor(root, { initialFilter = 'box-mate', onPuzzleCountChange } = {}) {
    this.root = root;
    // Map 'game' -> 'box-game', 'all' -> 'box-mate'
    this.activeBoxId = initialFilter === 'game' ? 'box-game' : initialFilter === 'all' ? 'box-mate' : initialFilter;
    this.difficultyFilter = 'all'; // 'all' | 'Beginner' | 'Intermediate' | 'Advanced'
    this.onPuzzleCountChange = onPuzzleCountChange;
    this.stats = getPuzzleStats();
    this.gamePuzzles = getSavedGamePuzzles();

    this.activePuzzle = null;
    this.chess = new Chess();
    this.stepIndex = 0;
    this.status = 'playing'; // 'playing' | 'wrong' | 'solved' | 'revealed'
    this.feedback = '';
    this.hintLevel = 0;
    this.lastMove = null;
    this.hadMistakeOnCurrent = false;
    this.board = null;

    const list = this.getBoxPuzzles();
    if (list.length > 0) {
      this.loadPuzzle(list[0]);
    } else {
      this.render();
    }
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

  loadPuzzle(puzzle) {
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
      // Thought-provoking conceptual hint — never reveals the piece or square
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
      // Second hint: names only the piece type, never the square or arrow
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
    const list = this.getBoxPuzzles();
    if (list.length === 0) return;
    const idx = list.findIndex((p) => p.id === this.activePuzzle?.id);
    const next = list[(idx + 1) % list.length];
    this.loadPuzzle(next);
  }

  render() {
    const boxes = this.getAllBoxes();
    const activeBox = this.getActiveBox();
    const list = this.getBoxPuzzles();
    const solvedSet = new Set(this.stats.solvedIds || []);

    if (!this.activePuzzle && list.length > 0) {
      this.activePuzzle = list[0];
      this.chess = new Chess(this.activePuzzle.fen);
    }

    const p = this.activePuzzle;
    const orientation = p ? p.turn : 'w';

    this.root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Tactical Puzzle Boxes</h1>
          <p class="page-subtitle">Train specific tactical motifs across skill levels with verified puzzles and your own Chess.com mistakes.</p>
        </div>
        <div class="stats-strip">
          <div class="stat-pill">Rating <span class="stat-val">${this.stats.rating}</span></div>
          <div class="stat-pill">Streak <span class="stat-val">${this.stats.streak}</span></div>
          <div class="stat-pill">Solved <span class="stat-val">${solvedSet.size}</span></div>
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

      <div class="study-grid">
        <div class="board-column">
          <div class="player-strip">
            <span class="player-name">
              <span class="player-dot ${p ? p.turn : 'w'}"></span>
              ${p ? `${p.turn === 'w' ? 'White' : 'Black'} to Move` : 'No Puzzle Selected'}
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
                : `<div class="item-list">
                    ${list
                      .map((item) => {
                        const isActive = p && p.id === item.id;
                        const isDone = solvedSet.has(item.id);
                        return `<div class="item-card ${isActive ? 'active' : ''}" data-puzzle-id="${item.id}">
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

    this.bindEvents();
  }

  bindEvents() {
    this.root.querySelector('#btn-puzzle-hint')?.addEventListener('click', () => this.showHint());
    this.root.querySelector('#btn-puzzle-solution')?.addEventListener('click', () => this.revealSolution());
    this.root.querySelector('#btn-puzzle-retry')?.addEventListener('click', () => {
      if (this.activePuzzle) this.loadPuzzle(this.activePuzzle);
    });
    this.root.querySelector('#btn-puzzle-next')?.addEventListener('click', () => this.nextPuzzle());

    this.root.querySelectorAll('[data-box-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeBoxId = btn.dataset.boxId;
        this.difficultyFilter = 'all';
        const list = this.getBoxPuzzles();
        this.activePuzzle = list[0] || null;
        if (this.activePuzzle) this.loadPuzzle(this.activePuzzle);
        else this.render();
      });
    });

    this.root.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.difficultyFilter = btn.dataset.diff;
        const list = this.getBoxPuzzles();
        this.activePuzzle = list[0] || null;
        if (this.activePuzzle) this.loadPuzzle(this.activePuzzle);
        else this.render();
      });
    });

    this.root.querySelectorAll('[data-puzzle-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-delete-puzzle]')) return;
        const found = this.getBoxPuzzles().find((x) => x.id === card.dataset.puzzleId);
        if (found) this.loadPuzzle(found);
      });
    });

    this.root.querySelectorAll('[data-delete-puzzle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.deletePuzzle;
        deleteGamePuzzle(id);
        this.gamePuzzles = getSavedGamePuzzles();
        if (this.onPuzzleCountChange) this.onPuzzleCountChange();
        if (this.activePuzzle?.id === id) {
          const list = this.getBoxPuzzles();
          this.activePuzzle = list[0] || null;
          if (this.activePuzzle) this.loadPuzzle(this.activePuzzle);
          else this.render();
        } else {
          this.render();
        }
      });
    });
  }
}

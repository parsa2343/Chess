import { Chess } from 'chess.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { CURATED_PUZZLES } from '../data/puzzles.js';
import { playChessSound } from '../utils/sound.js';
import {
  deleteGamePuzzle,
  getPuzzleStats,
  getSavedGamePuzzles,
  recordPuzzleResult,
} from '../utils/storage.js';

export class PuzzlesPage {
  constructor(root, { initialFilter = 'all', onPuzzleCountChange } = {}) {
    this.root = root;
    this.filter = initialFilter; // 'all' | 'game' | 'curated'
    this.onPuzzleCountChange = onPuzzleCountChange;
    this.stats = getPuzzleStats();
    this.gamePuzzles = getSavedGamePuzzles();

    this.activePuzzle = null;
    this.chess = new Chess();
    this.stepIndex = 0;
    this.status = 'playing'; // 'playing' | 'wrong' | 'solved' | 'revealed'
    this.feedback = '';
    this.hintArrow = [];
    this.lastMove = null;
    this.hadMistakeOnCurrent = false;
    this.board = null;

    const list = this.getFilteredPuzzles();
    if (list.length > 0) {
      this.loadPuzzle(list[0]);
    } else {
      this.render();
    }
  }

  destroy() {
    // cleanup if needed
  }

  getFilteredPuzzles() {
    const all = [...this.gamePuzzles, ...CURATED_PUZZLES];
    if (this.filter === 'game') return this.gamePuzzles;
    if (this.filter === 'curated') return CURATED_PUZZLES;
    return all;
  }

  loadPuzzle(puzzle) {
    this.activePuzzle = puzzle;
    this.chess = new Chess(puzzle.fen);
    this.stepIndex = 0;
    this.status = 'playing';
    this.feedback = `Find the best move for ${puzzle.turn === 'w' ? 'White' : 'Black'}.`;
    this.hintArrow = [];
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

    // Check if played move matches expected SAN OR achieves checkmate when expected is mate
    const isMatch = played.san === expectedSan || (testChess.isCheckmate() && expectedSan.includes('#'));

    if (!isMatch) {
      playChessSound('error');
      this.status = 'wrong';
      this.feedback = `${played.san} is not the best move. Try again or use a Hint!`;
      if (!this.hadMistakeOnCurrent) {
        this.hadMistakeOnCurrent = true;
        this.stats = recordPuzzleResult(this.activePuzzle.id, false, this.activePuzzle.rating);
      }
      this.render();
      return;
    }

    // Correct move!
    this.chess.move(played);
    this.lastMove = { from: played.from, to: played.to };
    this.hintArrow = [];
    this.stepIndex++;

    if (played.san.includes('+') || played.san.includes('#')) playChessSound('check');
    else if (played.captured) playChessSound('capture');
    else playChessSound('move');

    if (this.stepIndex >= this.activePuzzle.solution.length) {
      this.status = 'solved';
      this.feedback = 'Puzzle solved! Great tactical vision.';
      if (!this.hadMistakeOnCurrent) {
        this.stats = recordPuzzleResult(this.activePuzzle.id, true, this.activePuzzle.rating);
      }
      playChessSound('success');
      this.render();
      return;
    }

    // Play opponent's reply automatically after brief pause
    this.status = 'playing';
    this.feedback = `Good move (${played.san})! Keep going…`;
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
        this.feedback = `Opponent played ${reply.san}. Find the continuation!`;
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
    if (m) {
      this.hintArrow = [{ from: m.from, to: m.to, color: '#d99b38' }];
      this.feedback = `Hint: Look at moving your piece from ${m.from.toUpperCase()} to ${m.to.toUpperCase()}.`;
      this.render();
    }
  }

  revealSolution() {
    if (!this.activePuzzle) return;
    this.status = 'revealed';
    this.hintArrow = [];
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
    const list = this.getFilteredPuzzles();
    if (list.length === 0) return;
    const idx = list.findIndex((p) => p.id === this.activePuzzle?.id);
    const next = list[(idx + 1) % list.length];
    this.loadPuzzle(next);
  }

  render() {
    this.gamePuzzles = getSavedGamePuzzles();
    const list = this.getFilteredPuzzles();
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
          <h1 class="page-title">Tactical Puzzles</h1>
          <p class="page-subtitle">Sharpen your calculation with tactics extracted from your Chess.com games and curated motifs.</p>
        </div>
        <div class="stats-strip">
          <div class="stat-pill">Rating <span class="stat-val">${this.stats.rating}</span></div>
          <div class="stat-pill">Streak <span class="stat-val">${this.stats.streak}</span></div>
          <div class="stat-pill">Solved <span class="stat-val">${solvedSet.size}</span></div>
        </div>
      </div>

      <div class="study-grid">
        <div class="board-column">
          <div class="player-strip">
            <span class="player-name">
              <span class="player-dot ${p ? p.turn : 'w'}"></span>
              ${p ? `${p.turn === 'w' ? 'White' : 'Black'} to Move` : 'No Puzzle Selected'}
            </span>
            <span class="player-elo">${p ? `${p.theme} • ${p.rating}` : ''}</span>
          </div>

          <div class="board-mount" id="puzzle-board-mount"></div>

          <div class="board-toolbar">
            <div class="nav-controls">
              <button class="btn btn-sm" id="btn-puzzle-hint" ${!p || this.status === 'solved' ? 'disabled' : ''}>Hint</button>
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
              <span>Puzzle Library</span>
              <div class="segmented">
                <button class="segmented-btn ${this.filter === 'all' ? 'active' : ''}" data-filter="all">All (${this.gamePuzzles.length + CURATED_PUZZLES.length})</button>
                <button class="segmented-btn ${this.filter === 'game' ? 'active' : ''}" data-filter="game">My Games (${this.gamePuzzles.length})</button>
                <button class="segmented-btn ${this.filter === 'curated' ? 'active' : ''}" data-filter="curated">Curated (${CURATED_PUZZLES.length})</button>
              </div>
            </div>

            ${
              list.length === 0
                ? `<div class="empty-state">
                    No puzzles in <strong>My Games</strong> yet.<br/>
                    Review a Chess.com game and click <strong>Turn Mistakes into Puzzles</strong> to populate your personal tactics deck!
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
                              <span class="badge-class ${item.source === 'game' ? 'cls-inaccuracy' : 'cls-book'}">${item.theme}</span>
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
      arrows: this.hintArrow,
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

    this.root.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.filter = btn.dataset.filter;
        const list = this.getFilteredPuzzles();
        this.activePuzzle = list[0] || null;
        if (this.activePuzzle) {
          this.loadPuzzle(this.activePuzzle);
        } else {
          this.render();
        }
      });
    });

    this.root.querySelectorAll('[data-puzzle-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-delete-puzzle]')) return;
        const found = this.getFilteredPuzzles().find((x) => x.id === card.dataset.puzzleId);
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
          const list = this.getFilteredPuzzles();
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

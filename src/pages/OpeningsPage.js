import { Chess } from 'chess.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { OPENINGS } from '../data/openings.js';
import { playChessSound } from '../utils/sound.js';
import { getOpeningProgress, markVariationMastered } from '../utils/storage.js';

export class OpeningsPage {
  constructor(root, { onPracticeVsBot } = {}) {
    this.root = root;
    this.onPracticeVsBot = onPracticeVsBot;
    this.sideFilter = 'all'; // 'all' | 'w' | 'b'
    this.selectedOpening = OPENINGS[0];
    this.selectedVariation = OPENINGS[0].variations[0];
    this.mode = 'learn'; // 'learn' | 'drill'
    this.progress = getOpeningProgress();

    this.ply = 0; // 0..variation.moves.length
    this.orientation = this.selectedOpening.side;
    this.positions = [];
    this.drillFeedback = '';
    this.drillStatus = 'idle'; // 'idle' | 'playing' | 'wrong' | 'complete'
    this.board = null;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    window.addEventListener('keydown', this.handleKeyDown);

    this.buildPositions();
    this.render();
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  handleKeyDown(e) {
    if (this.mode !== 'learn') return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.goToPly(this.ply - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.goToPly(this.ply + 1);
    }
  }

  buildPositions() {
    const chess = new Chess();
    this.positions = [{ fen: chess.fen(), lastMove: null }];
    for (const mv of this.selectedVariation.moves) {
      const m = chess.move(mv.san);
      this.positions.push({
        fen: chess.fen(),
        lastMove: m ? { from: m.from, to: m.to } : null,
      });
    }
  }

  selectOpening(opening) {
    this.selectedOpening = opening;
    this.selectedVariation = opening.variations[0];
    this.orientation = opening.side;
    this.mode = 'learn';
    this.ply = 0;
    this.buildPositions();
    this.render();
  }

  selectVariation(variation) {
    this.selectedVariation = variation;
    this.ply = 0;
    this.buildPositions();
    if (this.mode === 'drill') {
      this.startDrill();
    } else {
      this.render();
    }
  }

  goToPly(nextPly) {
    const clamped = Math.max(0, Math.min(this.selectedVariation.moves.length, nextPly));
    if (clamped === this.ply) return;
    this.ply = clamped;
    if (clamped > 0) {
      const san = this.selectedVariation.moves[clamped - 1].san;
      if (san.includes('x')) playChessSound('capture');
      else playChessSound('move');
    }
    this.render();
  }

  startDrill() {
    this.mode = 'drill';
    this.orientation = this.selectedOpening.side;
    this.ply = 0;
    this.drillStatus = 'playing';
    this.drillFeedback = `Play the ${this.selectedVariation.name} as ${this.selectedOpening.side === 'w' ? 'White' : 'Black'}!`;
    this.render();

    // If drilling as Black, computer plays White's first move automatically
    if (this.selectedOpening.side === 'b') {
      this.playComputerBookMove();
    }
  }

  playComputerBookMove() {
    if (this.ply >= this.selectedVariation.moves.length) {
      this.finishDrill();
      return;
    }
    setTimeout(() => {
      if (this.mode !== 'drill') return;
      const mv = this.selectedVariation.moves[this.ply];
      if (!mv) return;
      this.ply++;
      if (mv.san.includes('x')) playChessSound('capture');
      else playChessSound('move');

      if (this.ply >= this.selectedVariation.moves.length) {
        this.finishDrill();
      } else {
        this.drillFeedback = `Opponent played ${mv.san}. Your turn!`;
        this.render();
      }
    }, 340);
  }

  finishDrill() {
    this.drillStatus = 'complete';
    this.drillFeedback = `Variation mastered! You completed the ${this.selectedVariation.name}.`;
    this.progress = markVariationMastered(this.selectedVariation.id);
    playChessSound('success');
    this.render();
  }

  handleDrillMove({ from, to, promotion }) {
    if (this.mode !== 'drill' || this.drillStatus === 'complete') return;
    const expected = this.selectedVariation.moves[this.ply];
    if (!expected) return;

    const chess = new Chess(this.positions[this.ply].fen);
    const played = chess.move({ from, to, promotion: promotion || 'q' });
    if (!played) return;

    if (played.san !== expected.san) {
      playChessSound('error');
      this.drillStatus = 'wrong';
      this.drillFeedback = `Not ${played.san} — in the ${this.selectedVariation.name}, play ${expected.san}.`;
      this.render();
      return;
    }

    this.ply++;
    this.drillStatus = 'playing';
    if (played.san.includes('x')) playChessSound('capture');
    else playChessSound('move');

    if (this.ply >= this.selectedVariation.moves.length) {
      this.finishDrill();
    } else {
      this.drillFeedback = `Correct (${played.san})!`;
      this.render();
      this.playComputerBookMove();
    }
  }

  getNextMoveArrow() {
    if (this.mode !== 'learn' || this.ply >= this.selectedVariation.moves.length) return [];
    const chess = new Chess(this.positions[this.ply].fen);
    const nextSan = this.selectedVariation.moves[this.ply].san;
    const m = chess.move(nextSan);
    return m ? [{ from: m.from, to: m.to, color: '#4caf7d' }] : [];
  }

  render() {
    const filteredOpenings = OPENINGS.filter(
      (o) => this.sideFilter === 'all' || o.side === this.sideFilter
    );
    const masteredSet = new Set(this.progress.masteredIds || []);
    const currentPos = this.positions[this.ply] || this.positions[0];
    const currentMoveObj = this.ply > 0 ? this.selectedVariation.moves[this.ply - 1] : null;

    const totalVars = OPENINGS.reduce((acc, o) => acc + o.variations.length, 0);

    this.root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Openings &amp; Variations</h1>
          <p class="page-subtitle">Explore classical and modern openings move-by-move, compare variations, and drill lines from memory.</p>
        </div>
        <div class="stats-strip">
          <div class="stat-pill">Variations Mastered <span class="stat-val">${masteredSet.size} / ${totalVars}</span></div>
        </div>
      </div>

      <div class="study-grid">
        <div class="board-column">
          <div class="player-strip">
            <span class="player-name">
              <span class="player-dot ${this.selectedOpening.side}"></span>
              ${this.selectedOpening.name}: ${this.selectedVariation.name}
            </span>
            <span class="player-elo">${this.selectedVariation.eco}</span>
          </div>

          <div class="board-mount" id="opening-board-mount"></div>

          <div class="board-toolbar">
            <div class="nav-controls">
              ${
                this.mode === 'learn'
                  ? `
                <button class="btn btn-sm" id="op-first">|&lt;</button>
                <button class="btn btn-sm" id="op-prev">&lt;</button>
                <button class="btn btn-sm" id="op-next">&gt;</button>
                <button class="btn btn-sm" id="op-last">&gt;|</button>
              `
                  : `<button class="btn btn-sm" id="op-restart-drill">Restart Drill</button>`
              }
            </div>
            <div style="display: flex; gap: 0.45rem;">
              <button class="btn btn-sm" id="op-flip">Flip Board</button>
              <div class="segmented">
                <button class="segmented-btn ${this.mode === 'learn' ? 'active' : ''}" data-op-mode="learn">Learn</button>
                <button class="segmented-btn ${this.mode === 'drill' ? 'active' : ''}" data-op-mode="drill">Drill</button>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="panel">
            <div class="panel-title">
              <span>${this.selectedOpening.name}</span>
              <div style="display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap;">
                ${
                  this.selectedOpening.universal
                    ? `<span class="badge-class cls-inaccuracy">★ ${this.selectedOpening.universalLabel}</span>`
                    : `<span class="badge-class cls-book">${this.selectedOpening.side === 'w' ? 'White Repertoire' : 'Black Repertoire'}</span>`
                }
                <button class="btn btn-sm btn-primary" id="op-play-bot">Practice vs Bot →</button>
              </div>
            </div>
            <p style="font-size: 0.84rem; color: var(--text-secondary); margin: 0 0 0.85rem;">${this.selectedOpening.description}</p>

            <div class="variation-tabs">
              ${this.selectedOpening.variations
                .map((v) => {
                  const isActive = v.id === this.selectedVariation.id;
                  const isMastered = masteredSet.has(v.id);
                  return `<button class="var-pill ${isActive ? 'active' : ''}" data-var-id="${v.id}">
                    ${isMastered ? '✓ ' : ''}${v.name}
                  </button>`;
                })
                .join('')}
            </div>

            ${
              this.mode === 'learn'
                ? `
              <div class="coach-box is-good">
                <div class="coach-title">
                  <span>${currentMoveObj ? `Move ${Math.ceil(this.ply / 2)}${this.ply % 2 === 1 ? '.' : '...'} ${currentMoveObj.san}` : 'Starting Position'}</span>
                  <span style="font-size: 0.76rem; color: var(--text-secondary);">${this.selectedVariation.difficulty}</span>
                </div>
                <p class="coach-desc">${currentMoveObj ? currentMoveObj.comment : this.selectedVariation.summary}</p>
              </div>
              <div class="chip-list">
                ${this.selectedVariation.moves
                  .map((mv, idx) => {
                    const num = idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : '';
                    return `<button class="chip-btn" style="${this.ply === idx + 1 ? 'border-color: var(--accent-amber); color: var(--accent-amber);' : ''}" data-op-ply="${idx + 1}">
                      ${num}${mv.san}
                    </button>`;
                  })
                  .join('')}
              </div>
            `
                : `
              <div class="alert-inline ${this.drillStatus === 'complete' ? 'alert-success' : this.drillStatus === 'wrong' ? 'alert-error' : ''}" style="${this.drillStatus === 'playing' ? 'background: var(--bg-elevated); border: 1px solid var(--border-subtle); color: var(--text-primary);' : ''}">
                ${this.drillFeedback}
              </div>
              <p style="font-size: 0.82rem; color: var(--text-secondary); margin: 0.65rem 0 0;">
                Progress: ${this.ply} / ${this.selectedVariation.moves.length} moves played
              </p>
            `
            }
          </div>

          <div class="panel">
            <div class="panel-title">
              <span>All Openings</span>
              <div class="segmented">
                <button class="segmented-btn ${this.sideFilter === 'all' ? 'active' : ''}" data-side="all">All</button>
                <button class="segmented-btn ${this.sideFilter === 'w' ? 'active' : ''}" data-side="w">White</button>
                <button class="segmented-btn ${this.sideFilter === 'b' ? 'active' : ''}" data-side="b">Black</button>
              </div>
            </div>
            <div class="item-list" style="max-height: 260px;">
              ${filteredOpenings
                .map(
                  (op) => `
                <button class="item-card ${op.id === this.selectedOpening.id ? 'active' : ''}" data-opening-id="${op.id}">
                  <div class="item-card-top">
                    <span>${op.universal ? '★ ' : ''}${op.name}</span>
                    <span class="badge-class ${op.universal ? 'cls-inaccuracy' : 'cls-book'}">${op.variations.length} variations</span>
                  </div>
                  <div class="item-card-sub">${op.universal ? `${op.universalLabel} • ` : `${op.eco} • `}${op.tagline}</div>
                </button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const mount = this.root.querySelector('#opening-board-mount');
    const isUsersTurn =
      this.mode === 'drill' &&
      this.drillStatus !== 'complete' &&
      new Chess(currentPos.fen).turn() === this.selectedOpening.side;

    this.board = new ChessBoard(mount, {
      fen: currentPos.fen,
      orientation: this.orientation,
      interactive: isUsersTurn ? this.selectedOpening.side : false,
      lastMove: currentPos.lastMove,
      arrows: this.getNextMoveArrow(),
      onMove: (mv) => this.handleDrillMove(mv),
    });

    this.bindEvents();
  }

  bindEvents() {
    this.root.querySelector('#op-first')?.addEventListener('click', () => this.goToPly(0));
    this.root.querySelector('#op-prev')?.addEventListener('click', () => this.goToPly(this.ply - 1));
    this.root.querySelector('#op-next')?.addEventListener('click', () => this.goToPly(this.ply + 1));
    this.root.querySelector('#op-last')?.addEventListener('click', () => this.goToPly(this.selectedVariation.moves.length));
    this.root.querySelector('#op-restart-drill')?.addEventListener('click', () => this.startDrill());
    this.root.querySelector('#op-flip')?.addEventListener('click', () => {
      this.orientation = this.orientation === 'w' ? 'b' : 'w';
      this.render();
    });
    this.root.querySelector('#op-play-bot')?.addEventListener('click', () => {
      if (this.onPracticeVsBot) {
        this.onPracticeVsBot(this.selectedOpening.id, this.selectedVariation.id);
      }
    });

    this.root.querySelectorAll('[data-op-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.opMode === 'drill') {
          this.startDrill();
        } else {
          this.mode = 'learn';
          this.render();
        }
      });
    });

    this.root.querySelectorAll('[data-var-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = this.selectedOpening.variations.find((v) => v.id === btn.dataset.varId);
        if (found) this.selectVariation(found);
      });
    });

    this.root.querySelectorAll('[data-op-ply]').forEach((btn) => {
      btn.addEventListener('click', () => this.goToPly(Number(btn.dataset.opPly)));
    });

    this.root.querySelectorAll('[data-side]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sideFilter = btn.dataset.side;
        this.render();
      });
    });

    this.root.querySelectorAll('[data-opening-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const found = OPENINGS.find((o) => o.id === card.dataset.openingId);
        if (found) this.selectOpening(found);
      });
    });
  }
}

import { Chess } from 'chess.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { OPENINGS } from '../data/openings.js';
import { analyzePosition } from '../engine/analyzer.js';
import { playChessSound } from '../utils/sound.js';

const BOT_LEVELS = [
  { id: 'beginner', label: 'Beginner (~900)', depth: 1, timeMs: 30, blunderChance: 0.25 },
  { id: 'intermediate', label: 'Intermediate (~1300)', depth: 2, timeMs: 55, blunderChance: 0.08 },
  { id: 'club', label: 'Club (~1650)', depth: 3, timeMs: 100, blunderChance: 0 },
  { id: 'master', label: 'Master (~2000)', depth: 4, timeMs: 220, blunderChance: 0 },
];

export class BotPage {
  constructor(root, { initialOpeningId = 'any', initialVariationId = '', onSendToReview } = {}) {
    this.root = root;
    this.onSendToReview = onSendToReview;

    this.playerSide = 'w'; // 'w' | 'b'
    this.botLevelId = 'intermediate';
    this.selectedOpeningId = initialOpeningId; // 'any' | opening.id
    this.selectedVariationId = initialVariationId; // '' | variation.id

    this.chess = new Chess();
    this.orientation = 'w';
    this.lastMove = null;
    this.isThinking = false;
    this.bookStatus = 'Ready to play';
    this.board = null;

    this.syncDefaultVariation();
    this.render();
  }

  destroy() {}

  getSelectedOpening() {
    if (this.selectedOpeningId === 'any') return null;
    return OPENINGS.find((o) => o.id === this.selectedOpeningId) || null;
  }

  getSelectedVariation() {
    const op = this.getSelectedOpening();
    if (!op) return null;
    return op.variations.find((v) => v.id === this.selectedVariationId) || op.variations[0] || null;
  }

  syncDefaultVariation() {
    const op = this.getSelectedOpening();
    if (!op) {
      this.selectedVariationId = '';
      return;
    }
    if (!op.variations.some((v) => v.id === this.selectedVariationId)) {
      this.selectedVariationId = op.variations[0]?.id || '';
    }
  }

  startNewGame() {
    this.chess = new Chess();
    this.orientation = this.playerSide;
    this.lastMove = null;
    this.isThinking = false;
    const varObj = this.getSelectedVariation();
    this.bookStatus = varObj ? `Bot Book: ${varObj.name}` : 'Free Play';
    this.render();

    if (this.chess.turn() !== this.playerSide) {
      this.makeBotMove();
    }
  }

  getBookMoveForCurrentPosition() {
    const varObj = this.getSelectedVariation();
    if (!varObj) return null;
    const history = this.chess.history();
    const ply = history.length;
    if (ply >= varObj.moves.length) return null;

    // Verify all moves played so far match the variation line
    for (let i = 0; i < ply; i++) {
      if (history[i] !== varObj.moves[i].san) {
        return null;
      }
    }

    const nextSan = varObj.moves[ply].san;
    const test = new Chess(this.chess.fen());
    const m = test.move(nextSan);
    return m ? m.san : null;
  }

  async makeBotMove() {
    if (this.chess.isGameOver() || this.chess.turn() === this.playerSide) return;
    this.isThinking = true;
    this.render();

    // Small natural pause so moves feel responsive
    await new Promise((r) => setTimeout(r, 260));
    if (this.chess.isGameOver() || this.chess.turn() === this.playerSide) {
      this.isThinking = false;
      return;
    }

    let chosenSan = this.getBookMoveForCurrentPosition();
    if (chosenSan) {
      this.bookStatus = `Book move (${chosenSan})`;
    } else {
      const level = BOT_LEVELS.find((l) => l.id === this.botLevelId) || BOT_LEVELS[1];
      const legal = this.chess.moves();
      if (level.blunderChance > 0 && Math.random() < level.blunderChance && legal.length > 1) {
        chosenSan = legal[Math.floor(Math.random() * legal.length)];
        this.bookStatus = 'Bot played dynamically';
      } else {
        const res = await analyzePosition(this.chess.fen(), {
          maxDepth: level.depth,
          timeMs: level.timeMs,
        });
        chosenSan = res.bestMoveSan || legal[0];
        this.bookStatus = this.getSelectedVariation() ? 'Out of book — Engine play' : 'Engine play';
      }
    }

    const moved = this.chess.move(chosenSan);
    this.isThinking = false;
    if (moved) {
      this.lastMove = { from: moved.from, to: moved.to };
      if (moved.san.includes('#') || moved.san.includes('+')) playChessSound('check');
      else if (moved.captured) playChessSound('capture');
      else playChessSound('move');
    }
    this.render();
  }

  handleUserMove({ from, to, promotion }) {
    if (this.isThinking || this.chess.isGameOver() || this.chess.turn() !== this.playerSide) return;
    const moved = this.chess.move({ from, to, promotion: promotion || 'q' });
    if (!moved) return;

    this.lastMove = { from: moved.from, to: moved.to };
    if (moved.san.includes('#') || moved.san.includes('+')) playChessSound('check');
    else if (moved.captured) playChessSound('capture');
    else playChessSound('move');

    this.render();

    if (!this.chess.isGameOver()) {
      this.makeBotMove();
    } else {
      playChessSound('success');
    }
  }

  undoTurn() {
    if (this.isThinking) return;
    // Undo bot's move + user's move if possible
    if (this.chess.history().length >= 2) {
      this.chess.undo();
      this.chess.undo();
    } else if (this.chess.history().length === 1) {
      this.chess.undo();
    }
    this.lastMove = null;
    this.render();
  }

  getGameStatusText() {
    if (this.chess.isCheckmate()) {
      const winner = this.chess.turn() === 'w' ? 'Black' : 'White';
      return `Checkmate! ${winner} wins.`;
    }
    if (this.chess.isDraw()) return 'Game drawn.';
    if (this.isThinking) return 'Bot is thinking…';
    return this.chess.turn() === this.playerSide ? 'Your turn' : 'Bot’s turn';
  }

  renderMoveList() {
    const hist = this.chess.history();
    if (hist.length === 0) return '<div class="empty-state" style="padding: 1rem;">Make a move to start the game.</div>';
    let html = '';
    for (let i = 0; i < hist.length; i += 2) {
      html += `<div class="move-row">
        <div class="move-num">${Math.floor(i / 2) + 1}.</div>
        <div class="move-cell"><span>${hist[i]}</span></div>
        <div class="move-cell"><span>${hist[i + 1] || ''}</span></div>
      </div>`;
    }
    return html;
  }

  render() {
    const op = this.getSelectedOpening();
    const level = BOT_LEVELS.find((l) => l.id === this.botLevelId) || BOT_LEVELS[1];
    const botSide = this.playerSide === 'w' ? 'b' : 'w';
    const topColor = this.orientation === 'w' ? 'b' : 'w';
    const botColor = this.orientation === 'w' ? 'w' : 'b';
    const topName = topColor === botSide ? `Athena Bot (${level.label.split(' ')[0]})` : 'You';
    const botName = botColor === botSide ? `Athena Bot (${level.label.split(' ')[0]})` : 'You';

    this.root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Play vs Bot</h1>
          <p class="page-subtitle">Pick the opening &amp; variation the bot plays so you can practice your repertoire in real games.</p>
        </div>
      </div>

      <div class="study-grid">
        <div class="board-column">
          <div class="player-strip">
            <span class="player-name"><span class="player-dot ${topColor}"></span>${topName}</span>
            <span class="player-elo">${this.bookStatus}</span>
          </div>

          <div class="board-mount" id="bot-board-mount"></div>

          <div class="player-strip">
            <span class="player-name"><span class="player-dot ${botColor}"></span>${botName}</span>
            <span class="player-elo">${this.getGameStatusText()}</span>
          </div>

          <div class="board-toolbar">
            <div class="nav-controls">
              <button class="btn btn-sm" id="bot-undo" ${this.chess.history().length === 0 || this.isThinking ? 'disabled' : ''}>Undo</button>
              <button class="btn btn-sm" id="bot-new">New Game</button>
            </div>
            <div style="display: flex; gap: 0.4rem;">
              <button class="btn btn-sm" id="bot-flip">Flip Board</button>
              ${
                this.chess.history().length >= 4
                  ? `<button class="btn btn-sm btn-primary" id="bot-review">Review Game →</button>`
                  : ''
              }
            </div>
          </div>
        </div>

        <div>
          <div class="panel">
            <div class="panel-title">
              <span>Bot Setup</span>
              <div class="segmented">
                <button class="segmented-btn ${this.playerSide === 'w' ? 'active' : ''}" data-play-side="w">Play White</button>
                <button class="segmented-btn ${this.playerSide === 'b' ? 'active' : ''}" data-play-side="b">Play Black</button>
              </div>
            </div>

            <div style="display: grid; gap: 0.7rem;">
              <div>
                <label style="display: block; font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Bot Strength</label>
                <select id="bot-level-select" class="input-field">
                  ${BOT_LEVELS.map(
                    (l) => `<option value="${l.id}" ${l.id === this.botLevelId ? 'selected' : ''}>${l.label}</option>`
                  ).join('')}
                </select>
              </div>

              <div>
                <label style="display: block; font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Opening / Defense Line</label>
                <select id="bot-opening-select" class="input-field">
                  <option value="any" ${this.selectedOpeningId === 'any' ? 'selected' : ''}>Free Play (No forced opening)</option>
                  ${OPENINGS.map(
                    (o) => `<option value="${o.id}" ${o.id === this.selectedOpeningId ? 'selected' : ''}>
                      ${o.universal ? '★ ' : ''}${o.name} (${o.side === 'w' ? 'White' : 'Black'})
                    </option>`
                  ).join('')}
                </select>
              </div>

              ${
                op
                  ? `<div>
                      <label style="display: block; font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 0.25rem;">Variation</label>
                      <select id="bot-variation-select" class="input-field">
                        ${op.variations
                          .map(
                            (v) => `<option value="${v.id}" ${v.id === this.selectedVariationId ? 'selected' : ''}>${v.name} (${v.difficulty})</option>`
                          )
                          .join('')}
                      </select>
                    </div>`
                  : ''
              }

              <button class="btn btn-primary" id="bot-start-match">Start / Reset Match</button>
            </div>
          </div>

          <div class="panel">
            <div class="panel-title">
              <span>Moves (${this.chess.history().length})</span>
              <span style="font-size: 0.76rem; color: var(--text-secondary);">${this.getGameStatusText()}</span>
            </div>
            <div class="move-list-scroll" style="max-height: 240px;">
              ${this.renderMoveList()}
            </div>
          </div>
        </div>
      </div>
    `;

    const mount = this.root.querySelector('#bot-board-mount');
    this.board = new ChessBoard(mount, {
      fen: this.chess.fen(),
      orientation: this.orientation,
      interactive: !this.isThinking && !this.chess.isGameOver() && this.chess.turn() === this.playerSide ? this.playerSide : false,
      lastMove: this.lastMove,
      onMove: (mv) => this.handleUserMove(mv),
    });

    this.bindEvents();
  }

  bindEvents() {
    this.root.querySelector('#bot-undo')?.addEventListener('click', () => this.undoTurn());
    this.root.querySelector('#bot-new')?.addEventListener('click', () => this.startNewGame());
    this.root.querySelector('#bot-start-match')?.addEventListener('click', () => this.startNewGame());
    this.root.querySelector('#bot-flip')?.addEventListener('click', () => {
      this.orientation = this.orientation === 'w' ? 'b' : 'w';
      this.render();
    });

    this.root.querySelector('#bot-review')?.addEventListener('click', () => {
      if (this.onSendToReview) {
        this.onSendToReview(this.chess.pgn());
      }
    });

    this.root.querySelectorAll('[data-play-side]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.playerSide = btn.dataset.playSide;
        this.startNewGame();
      });
    });

    this.root.querySelector('#bot-level-select')?.addEventListener('change', (e) => {
      this.botLevelId = e.target.value;
    });

    this.root.querySelector('#bot-opening-select')?.addEventListener('change', (e) => {
      this.selectedOpeningId = e.target.value;
      this.syncDefaultVariation();
      // Auto-orient to the side the user would want to practice if picking a universal opening
      const op = this.getSelectedOpening();
      if (op) {
        this.playerSide = op.side;
      }
      this.startNewGame();
    });

    this.root.querySelector('#bot-variation-select')?.addEventListener('change', (e) => {
      this.selectedVariationId = e.target.value;
      this.startNewGame();
    });
  }
}

import { Chess } from 'chess.js';
import { getPieceSvg } from './pieces.js';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export class ChessBoard {
  constructor(container, options = {}) {
    this.container = container;
    this.chess = new Chess(options.fen || undefined);
    this.orientation = options.orientation || 'w';
    this.interactive = options.interactive ?? true; // true | false | 'w' | 'b'
    this.onMove = options.onMove || null;
    this.lastMove = options.lastMove || null;
    this.arrows = options.arrows || [];
    this.moveBadge = options.moveBadge || null;
    this.showBadgePopup = options.showBadgePopup ?? false;
    this.onBadgeToggle = options.onBadgeToggle || null;
    this.selectedSquare = null;
    this.legalTargets = [];
    this.pendingPromotion = null;
    this.dragFrom = null;

    this.render();
  }

  setState({ fen, orientation, interactive, lastMove, arrows, moveBadge, showBadgePopup }) {
    if (fen !== undefined) {
      this.chess.load(fen);
      this.selectedSquare = null;
      this.legalTargets = [];
      this.pendingPromotion = null;
    }
    if (orientation !== undefined) this.orientation = orientation;
    if (interactive !== undefined) this.interactive = interactive;
    if (lastMove !== undefined) this.lastMove = lastMove;
    if (arrows !== undefined) this.arrows = arrows;
    if (moveBadge !== undefined) this.moveBadge = moveBadge;
    if (showBadgePopup !== undefined) this.showBadgePopup = showBadgePopup;
    this.render();
  }

  canMoveColor(color) {
    if (!this.interactive) return false;
    if (this.interactive === true) return true;
    return this.interactive === color;
  }

  getCheckedSquare() {
    if (!this.chess.inCheck()) return null;
    const turn = this.chess.turn();
    const board = this.chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === turn) {
          return FILES[c] + RANKS[r];
        }
      }
    }
    return null;
  }

  handleSquareClick(sq) {
    if (!this.interactive || this.pendingPromotion) return;

    // If a square is already selected and clicked square is a legal target
    if (this.selectedSquare) {
      const targetMove = this.legalTargets.find((m) => m.to === sq);
      if (targetMove) {
        this.attemptMove(this.selectedSquare, sq);
        return;
      }
    }

    const piece = this.chess.get(sq);
    if (piece && piece.color === this.chess.turn() && this.canMoveColor(piece.color)) {
      if (this.selectedSquare === sq) {
        this.selectedSquare = null;
        this.legalTargets = [];
      } else {
        this.selectedSquare = sq;
        this.legalTargets = this.chess.moves({ square: sq, verbose: true });
      }
      this.render();
    } else {
      this.selectedSquare = null;
      this.legalTargets = [];
      this.render();
    }
  }

  attemptMove(from, to) {
    const moves = this.chess.moves({ square: from, verbose: true }).filter((m) => m.to === to);
    if (moves.length === 0) return false;

    const hasPromotion = moves.some((m) => m.promotion);
    if (hasPromotion) {
      this.pendingPromotion = { from, to, color: this.chess.turn() };
      this.selectedSquare = null;
      this.legalTargets = [];
      this.render();
      return true;
    }

    const moveObj = { from, to };
    this.selectedSquare = null;
    this.legalTargets = [];
    if (this.onMove) {
      this.onMove(moveObj);
    }
    return true;
  }

  completePromotion(pieceType) {
    if (!this.pendingPromotion) return;
    const { from, to } = this.pendingPromotion;
    this.pendingPromotion = null;
    if (this.onMove) {
      this.onMove({ from, to, promotion: pieceType });
    }
  }

  squareToCoords(sq) {
    const fileIdx = FILES.indexOf(sq[0]);
    const rankIdx = RANKS.indexOf(sq[1]);
    const col = this.orientation === 'w' ? fileIdx : 7 - fileIdx;
    const row = this.orientation === 'w' ? rankIdx : 7 - rankIdx;
    return {
      x: col * 12.5 + 6.25,
      y: row * 12.5 + 6.25,
    };
  }

  renderArrowsSvg() {
    if (!this.arrows || this.arrows.length === 0) return '';
    const defs = [];
    const lines = [];

    this.arrows.forEach((arr, idx) => {
      if (!arr.from || !arr.to) return;
      const p1 = this.squareToCoords(arr.from);
      const p2 = this.squareToCoords(arr.to);
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      // Shorten slightly at start and tip
      const sx = p1.x + (dx / len) * 1.6;
      const sy = p1.y + (dy / len) * 1.6;
      const ex = p2.x - (dx / len) * 2.8;
      const ey = p2.y - (dy / len) * 2.8;
      const color = arr.color || '#4caf7d';
      const markerId = `arrow-head-${idx}`;

      defs.push(
        `<marker id="${markerId}" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto">
          <path d="M0,0.4 L3.5,2 L0,3.6 Z" fill="${color}" />
        </marker>`
      );
      lines.push(
        `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="${color}" stroke-width="2.1" stroke-linecap="round" opacity="0.88" marker-end="url(#${markerId})" />`
      );
    });

    return `<svg class="board-arrows" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>${defs.join('')}</defs>
      ${lines.join('')}
    </svg>`;
  }

  render() {
    const board = this.chess.board();
    const checkedSq = this.getCheckedSquare();
    const legalToSet = new Set(this.legalTargets.map((m) => m.to));
    const rows = this.orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
    const cols = this.orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

    let squaresHtml = '';
    for (let rIdx = 0; rIdx < 8; rIdx++) {
      const r = rows[rIdx];
      for (let cIdx = 0; cIdx < 8; cIdx++) {
        const c = cols[cIdx];
        const sq = FILES[c] + RANKS[r];
        const isLight = (r + c) % 2 === 0;
        const piece = board[r][c];
        const isSelected = this.selectedSquare === sq;
        const isLastFrom = this.lastMove && this.lastMove.from === sq;
        const isLastTo = this.lastMove && this.lastMove.to === sq;
        const isChecked = checkedSq === sq;
        const isLegal = legalToSet.has(sq);

        const classes = ['board-square', isLight ? 'sq-light' : 'sq-dark'];
        if (isSelected) classes.push('sq-selected');
        if (isLastFrom || isLastTo) classes.push('sq-last');
        if (isChecked) classes.push('sq-check');

        const rankLabel = cIdx === 0 ? `<span class="coord-rank">${RANKS[r]}</span>` : '';
        const fileLabel = rIdx === 7 ? `<span class="coord-file">${FILES[c]}</span>` : '';

        let hintHtml = '';
        if (isLegal) {
          hintHtml = piece ? '<span class="legal-ring"></span>' : '<span class="legal-dot"></span>';
        }

        const draggable = piece && piece.color === this.chess.turn() && this.canMoveColor(piece.color);
        const pieceHtml = piece
          ? `<div class="piece-wrap ${draggable ? 'is-draggable' : ''}" draggable="${draggable}">${getPieceSvg(piece.color, piece.type)}</div>`
          : '';

        const badgeHtml =
          this.moveBadge && this.moveBadge.square === sq
            ? `<button type="button" class="sq-move-badge badge-${this.moveBadge.key}" id="board-move-badge" title="${this.moveBadge.label}: click for details">${this.moveBadge.symbol}</button>`
            : '';

        squaresHtml += `<div class="${classes.join(' ')}" data-square="${sq}">
          ${rankLabel}${fileLabel}${hintHtml}${pieceHtml}${badgeHtml}
        </div>`;
      }
    }

    let badgePopupHtml = '';
    if (this.moveBadge && this.showBadgePopup) {
      const coords = this.squareToCoords(this.moveBadge.square);
      const alignRight = coords.x > 55;
      const alignBottom = coords.y > 62;
      const leftPct = alignRight ? Math.max(4, coords.x - 58) : Math.min(46, coords.x + 4);
      const topPct = alignBottom ? Math.max(4, coords.y - 32) : Math.min(68, coords.y + 4);
      badgePopupHtml = `<div class="badge-popup" style="left: ${leftPct}%; top: ${topPct}%;">
        <div class="badge-popup-head">
          <span class="badge-pill badge-${this.moveBadge.key}">${this.moveBadge.symbol} ${this.moveBadge.label}</span>
          <span class="badge-popup-move">${this.moveBadge.title || ''}</span>
          <button type="button" class="badge-popup-close" id="btn-close-badge-popup" aria-label="Close">×</button>
        </div>
        <p class="badge-popup-body">${this.moveBadge.reason || ''}</p>
      </div>`;
    }

    let promoHtml = '';
    if (this.pendingPromotion) {
      const col = this.pendingPromotion.color;
      promoHtml = `<div class="promo-overlay">
        <div class="promo-modal">
          <div class="promo-title">Promote Pawn</div>
          <div class="promo-choices">
            ${['q', 'r', 'b', 'n']
              .map(
                (t) => `<button class="promo-btn" data-promo="${t}" title="Promote to ${t.toUpperCase()}">
                  ${getPieceSvg(col, t)}
                </button>`
              )
              .join('')}
          </div>
        </div>
      </div>`;
    }

    this.container.innerHTML = `
      <div class="chessboard-frame">
        <div class="chessboard-grid">${squaresHtml}</div>
        ${this.renderArrowsSvg()}
        ${badgePopupHtml}
        ${promoHtml}
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const squares = this.container.querySelectorAll('.board-square');
    squares.forEach((el) => {
      const sq = el.dataset.square;
      el.addEventListener('click', () => this.handleSquareClick(sq));

      el.addEventListener('dragstart', (e) => {
        const piece = this.chess.get(sq);
        if (!piece || piece.color !== this.chess.turn() || !this.canMoveColor(piece.color)) {
          e.preventDefault();
          return;
        }
        this.dragFrom = sq;
        this.selectedSquare = sq;
        this.legalTargets = this.chess.moves({ square: sq, verbose: true });
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', sq);
      });

      el.addEventListener('dragover', (e) => {
        if (this.dragFrom) e.preventDefault();
      });

      el.addEventListener('drop', (e) => {
        e.preventDefault();
        const from = this.dragFrom || e.dataTransfer.getData('text/plain');
        this.dragFrom = null;
        if (from && from !== sq) {
          const moved = this.attemptMove(from, sq);
          if (!moved) {
            this.selectedSquare = null;
            this.legalTargets = [];
            this.render();
          }
        }
      });
    });

    const promoBtns = this.container.querySelectorAll('.promo-btn');
    promoBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.completePromotion(btn.dataset.promo);
      });
    });

    this.container.querySelector('#board-move-badge')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showBadgePopup = !this.showBadgePopup;
      if (this.onBadgeToggle) this.onBadgeToggle(this.showBadgePopup);
      this.render();
    });

    this.container.querySelector('#btn-close-badge-popup')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showBadgePopup = false;
      if (this.onBadgeToggle) this.onBadgeToggle(false);
      this.render();
    });
  }
}

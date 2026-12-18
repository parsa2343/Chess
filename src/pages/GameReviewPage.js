import { Chess } from 'chess.js';
import { ChessBoard } from '../components/ChessBoard.js';
import { SAMPLE_GAMES } from '../data/sampleGames.js';
import {
  analyzePosition,
  cpToWinPct,
  extractPuzzlesFromReview,
  fetchChessComUserGames,
  formatEval,
  parsePgnGame,
  runFullGameReview,
} from '../engine/analyzer.js';
import { playChessSound } from '../utils/sound.js';
import {
  deleteAnalyzedGame,
  getAnalyzedGames,
  getPrefs,
  saveAnalyzedGame,
  saveGamePuzzles,
  savePrefs,
} from '../utils/storage.js';

export class GameReviewPage {
  constructor(root, { initialPgn = null, onNavigateToPuzzles, onPuzzleCountChange } = {}) {
    this.root = root;
    this.onNavigateToPuzzles = onNavigateToPuzzles;
    this.onPuzzleCountChange = onPuzzleCountChange;

    const prefs = getPrefs();
    this.defaultUsername = prefs.defaultChessComUser || '';
    this.importMode = initialPgn ? 'pgn' : this.defaultUsername ? 'username' : 'pgn'; // 'pgn' | 'username' | 'custom'
    this.pgnInput = initialPgn || SAMPLE_GAMES[0].pgn;
    this.usernameInput = this.defaultUsername;
    this.fetchedGames = [];
    this.analyzedGames = getAnalyzedGames();
    this.isFetching = false;
    this.isAnalyzing = false;
    this.progress = { done: 0, total: 0 };
    this.errorMsg = '';
    this.puzzleNotice = '';

    this.parsedGame = null;
    this.review = null;
    this.currentPly = 0; // 0 = starting position, 1..N = after move ply-1
    this.orientation = 'w';
    this.puzzleSide = 'both';
    this.importCollapsed = false;
    this.board = null;

    // Custom Board interactive reviewer state
    this.customChess = new Chess();
    this.customEval = null;
    this.customAnalyzing = false;
    this.customLastMove = null;
    this.customRedoStack = [];
    this.customReqId = 0;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    window.addEventListener('keydown', this.handleKeyDown);

    // Load default or passed PGN immediately so the board isn't empty
    try {
      this.parsedGame = parsePgnGame(this.pgnInput);
    } catch {
      // ignore
    }

    this.render();

    if (initialPgn) {
      this.startReview(initialPgn);
    } else if (this.defaultUsername) {
      this.handleFetchUsername({ silent: true });
    }
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  handleKeyDown(e) {
    if (['TEXTAREA', 'INPUT', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (this.importMode === 'custom') {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.customUndo();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.customRedo();
      }
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.goToPly(this.currentPly - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.goToPly(this.currentPly + 1);
    }
  }

  goToPly(ply) {
    const total = this.parsedGame ? this.parsedGame.moves.length : 0;
    const next = Math.max(0, Math.min(total, ply));
    if (next === this.currentPly) return;
    this.currentPly = next;

    if (this.parsedGame && next > 0) {
      const m = this.parsedGame.moves[next - 1];
      if (m.san.includes('#') || m.san.includes('+')) playChessSound('check');
      else if (m.captured) playChessSound('capture');
      else playChessSound('move');
    }

    this.updateBoardAndPanels();
  }

  async startReview(pgnText) {
    this.errorMsg = '';
    this.puzzleNotice = '';

    if (pgnText.trim().startsWith('http') && pgnText.includes('chess.com/game')) {
      this.errorMsg =
        'You pasted a Chess.com game URL. Copy the game PGN (Share → PGN on Chess.com) or use the "Chess.com Username" tab to pull your recent games directly!';
      this.render();
      return;
    }

    try {
      this.parsedGame = parsePgnGame(pgnText);
      this.review = null;
      this.currentPly = 0;
      this.isAnalyzing = true;
      this.progress = { done: 0, total: this.parsedGame.fens.length };
      this.render();

      const review = await runFullGameReview(this.parsedGame, (done, total) => {
        this.progress = { done, total };
        const fill = this.root.querySelector('#review-progress-fill');
        const label = this.root.querySelector('#review-progress-label');
        if (fill) fill.style.width = `${Math.round((done / total) * 100)}%`;
        if (label) label.textContent = `Analyzing position ${done} of ${total}…`;
      });

      this.review = review;
      this.analyzedGames = saveAnalyzedGame(this.parsedGame, review);
      this.isAnalyzing = false;
      this.importCollapsed = true;
      this.currentPly = this.parsedGame.moves.length;
      playChessSound('success');
      this.render();
    } catch (err) {
      this.isAnalyzing = false;
      this.errorMsg = err.message || 'Could not parse PGN.';
      this.render();
    }
  }

  async handleFetchUsername({ silent = false } = {}) {
    if (!this.usernameInput.trim()) return;
    if (!silent) this.errorMsg = '';
    this.isFetching = true;
    this.render();
    try {
      this.fetchedGames = await fetchChessComUserGames(this.usernameInput);
      this.isFetching = false;
      this.render();
    } catch (err) {
      this.isFetching = false;
      if (!silent) {
        this.errorMsg = err.message || 'Failed to fetch Chess.com games.';
      }
      this.render();
    }
  }

  loadSavedReview(entry) {
    this.parsedGame = entry.parsedGame;
    this.review = entry.review;
    this.pgnInput = entry.pgn || '';
    this.currentPly = entry.parsedGame.moves.length;
    this.importCollapsed = true;
    this.errorMsg = '';
    this.puzzleNotice = '';
    playChessSound('move');
    this.render();
  }

  handleTurnIntoPuzzles() {
    if (!this.review) return;
    const extracted = extractPuzzlesFromReview(this.review, this.puzzleSide);
    if (extracted.length === 0) {
      this.puzzleNotice = 'No major mistakes or blunders found for the selected side — clean game!';
      this.render();
      return;
    }
    const { added } = saveGamePuzzles(extracted);
    if (this.onPuzzleCountChange) this.onPuzzleCountChange();
    this.puzzleNotice = `Saved ${added} new puzzle${added === 1 ? '' : 's'} (${extracted.length} tactical moments found) to My Game Puzzles!`;
    playChessSound('success');
    this.render();
  }

  async evaluateCustomPosition() {
    const reqId = ++this.customReqId;
    this.customAnalyzing = true;
    this.updateCustomOverlay();
    try {
      const res = await analyzePosition(this.customChess.fen(), {
        maxDepth: 14,
        timeMs: 180,
        skillLevel: 20,
      });
      if (reqId !== this.customReqId) return;
      this.customEval = res;
      this.customAnalyzing = false;
      this.updateCustomOverlay();
    } catch {
      if (reqId !== this.customReqId) return;
      this.customAnalyzing = false;
      this.updateCustomOverlay();
    }
  }

  handleCustomMove({ from, to, promotion }) {
    const moved = this.customChess.move({ from, to, promotion: promotion || 'q' });
    if (!moved) return;
    this.customRedoStack = [];
    this.customLastMove = { from: moved.from, to: moved.to };
    if (moved.san.includes('#') || moved.san.includes('+')) playChessSound('check');
    else if (moved.captured) playChessSound('capture');
    else playChessSound('move');
    this.customEval = null;
    this.render();
    this.evaluateCustomPosition();
  }

  customUndo() {
    const undone = this.customChess.undo();
    if (!undone) return;
    this.customRedoStack.push(undone.san);
    const hist = this.customChess.history({ verbose: true });
    const prev = hist[hist.length - 1];
    this.customLastMove = prev ? { from: prev.from, to: prev.to } : null;
    this.customEval = null;
    playChessSound('move');
    this.render();
    if (hist.length > 0) this.evaluateCustomPosition();
  }

  customRedo() {
    if (this.customRedoStack.length === 0) return;
    const nextSan = this.customRedoStack.pop();
    const moved = this.customChess.move(nextSan);
    if (!moved) return;
    this.customLastMove = { from: moved.from, to: moved.to };
    if (moved.san.includes('#') || moved.san.includes('+')) playChessSound('check');
    else if (moved.captured) playChessSound('capture');
    else playChessSound('move');
    this.customEval = null;
    this.render();
    this.evaluateCustomPosition();
  }

  customGoFirst() {
    while (this.customChess.history().length > 0) {
      const u = this.customChess.undo();
      if (u) this.customRedoStack.push(u.san);
      else break;
    }
    this.customLastMove = null;
    this.customEval = null;
    playChessSound('move');
    this.render();
  }

  customGoLast() {
    if (this.customRedoStack.length === 0) return;
    let last = null;
    while (this.customRedoStack.length > 0) {
      const san = this.customRedoStack.pop();
      const m = this.customChess.move(san);
      if (m) last = m;
    }
    this.customLastMove = last ? { from: last.from, to: last.to } : null;
    this.customEval = null;
    playChessSound('move');
    this.render();
    this.evaluateCustomPosition();
  }

  customReset() {
    this.customChess = new Chess();
    this.customRedoStack = [];
    this.customLastMove = null;
    this.customEval = null;
    this.render();
  }

  playCustomBestReply() {
    if (!this.customEval?.bestMoveSan) return;
    const m = this.customChess.move(this.customEval.bestMoveSan);
    if (!m) return;
    this.customRedoStack = [];
    this.customLastMove = { from: m.from, to: m.to };
    if (m.san.includes('#') || m.san.includes('+')) playChessSound('check');
    else if (m.captured) playChessSound('capture');
    else playChessSound('move');
    this.customEval = null;
    this.render();
    this.evaluateCustomPosition();
  }

  updateCustomOverlay() {
    if (this.importMode !== 'custom') return;
    if (this.board) {
      this.board.setState({
        fen: this.customChess.fen(),
        orientation: this.orientation,
        interactive: true,
        lastMove: this.customLastMove,
        arrows: this.getCurrentArrows(),
        moveBadge: null,
        showBadgePopup: false,
      });
    }
    const ev = this.getCurrentEval();
    const winPct = ev.mateIn !== null && ev.mateIn !== undefined ? (ev.mateIn > 0 ? 98 : 2) : cpToWinPct(ev.evalCp);
    const whiteBar = this.root.querySelector('#eval-bar-white');
    const evalText = formatEval(ev.evalCp, ev.mateIn);
    const topLabel = this.root.querySelector('#eval-label-top');
    const botLabel = this.root.querySelector('#eval-label-bottom');
    if (whiteBar) {
      const displayPct = this.orientation === 'w' ? winPct : 100 - winPct;
      whiteBar.style.height = `${Math.max(4, Math.min(96, displayPct))}%`;
    }
    if (topLabel && botLabel) {
      const whiteWinning = winPct >= 50;
      topLabel.textContent = whiteWinning ? '' : evalText;
      botLabel.textContent = whiteWinning ? evalText : '';
    }
    const coachEl = this.root.querySelector('#coach-callout');
    if (coachEl) {
      coachEl.innerHTML = this.renderCoachHtml();
    }
    const playBestBtn = this.root.querySelector('#btn-custom-play-best');
    if (playBestBtn) {
      playBestBtn.disabled = !this.customEval?.bestMoveSan || this.customAnalyzing;
    }
  }

  getCurrentEval() {
    if (this.importMode === 'custom') {
      return this.customEval || { evalCp: 20, mateIn: null };
    }
    if (!this.review) return { evalCp: 20, mateIn: null };
    if (this.currentPly === 0) return this.review.initialEval;
    return this.review.moves[this.currentPly - 1].evalAfter;
  }

  getCurrentArrows() {
    if (this.importMode === 'custom') {
      if (this.customEval?.bestMoveFrom && this.customEval?.bestMoveTo) {
        return [{ from: this.customEval.bestMoveFrom, to: this.customEval.bestMoveTo, color: '#4caf7d' }];
      }
      return [];
    }
    if (!this.review || this.currentPly === 0) return [];
    const m = this.review.moves[this.currentPly - 1];
    const arrows = [];
    if (m.bestMoveFrom && m.bestMoveTo && m.bestMoveSan !== m.san) {
      arrows.push({ from: m.bestMoveFrom, to: m.bestMoveTo, color: '#4caf7d' });
    }
    if (m.classification.key === 'blunder' || m.classification.key === 'mistake') {
      arrows.push({ from: m.from, to: m.to, color: '#e05a5a' });
    }
    return arrows;
  }

  getCurrentMoveBadge() {
    if (this.importMode === 'custom') return null;
    if (!this.review || this.currentPly === 0) return null;
    const m = this.review.moves[this.currentPly - 1];
    const cls = m.classification;
    return {
      square: m.to,
      symbol: cls.symbol,
      key: cls.key,
      label: cls.label,
      reason: cls.reason,
      title: `${m.moveNumber}${m.color === 'w' ? '.' : '...'} ${m.san}`,
    };
  }

  shouldAutoShowPopup(badge) {
    return Boolean(badge);
  }

  updateBoardAndPanels() {
    const fen = this.parsedGame ? this.parsedGame.fens[this.currentPly] : undefined;
    const lastMove =
      this.parsedGame && this.currentPly > 0
        ? {
            from: this.parsedGame.moves[this.currentPly - 1].from,
            to: this.parsedGame.moves[this.currentPly - 1].to,
          }
        : null;

    const moveBadge = this.getCurrentMoveBadge();
    if (this.board) {
      this.board.setState({
        fen,
        orientation: this.orientation,
        interactive: false,
        lastMove,
        arrows: this.getCurrentArrows(),
        moveBadge,
        showBadgePopup: this.shouldAutoShowPopup(moveBadge),
      });
    }

    // Update eval bar
    const ev = this.getCurrentEval();
    const winPct = ev.mateIn !== null && ev.mateIn !== undefined ? (ev.mateIn > 0 ? 98 : 2) : cpToWinPct(ev.evalCp);
    const whiteBar = this.root.querySelector('#eval-bar-white');
    const evalText = formatEval(ev.evalCp, ev.mateIn);
    const topLabel = this.root.querySelector('#eval-label-top');
    const botLabel = this.root.querySelector('#eval-label-bottom');
    if (whiteBar) {
      const displayPct = this.orientation === 'w' ? winPct : 100 - winPct;
      whiteBar.style.height = `${Math.max(4, Math.min(96, displayPct))}%`;
    }
    if (topLabel && botLabel) {
      const whiteWinning = winPct >= 50;
      topLabel.textContent = whiteWinning ? '' : evalText;
      botLabel.textContent = whiteWinning ? evalText : '';
    }

    // Highlight active move (scroll only inside .move-list-scroll, never the page)
    const moveList = this.root.querySelector('.move-list-scroll');
    this.root.querySelectorAll('.move-cell').forEach((cell) => {
      const ply = Number(cell.dataset.ply);
      const isActive = ply === this.currentPly;
      cell.classList.toggle('active', isActive);
      if (isActive && moveList) {
        const cellTop = cell.offsetTop;
        const cellBottom = cellTop + cell.offsetHeight;
        if (cellTop < moveList.scrollTop) {
          moveList.scrollTop = cellTop;
        } else if (cellBottom > moveList.scrollTop + moveList.clientHeight) {
          moveList.scrollTop = cellBottom - moveList.clientHeight;
        }
      }
    });

    // Update Coach Callout
    const coachEl = this.root.querySelector('#coach-callout');
    if (coachEl) {
      coachEl.innerHTML = this.renderCoachHtml();
    }
  }

  renderCoachHtml() {
    if (this.importMode === 'custom') {
      const turnName = this.customChess.turn() === 'w' ? 'White' : 'Black';
      if (this.customChess.isCheckmate()) {
        return `<div class="coach-box is-good">
          <div class="coach-title">Checkmate!</div>
          <p class="coach-desc">${turnName === 'White' ? 'Black' : 'White'} delivered checkmate. Reset or Undo to explore another line.</p>
        </div>`;
      }
      if (this.customChess.isDraw()) {
        return `<div class="coach-box">
          <div class="coach-title">Draw</div>
          <p class="coach-desc">Position is a draw. Undo or Reset to continue exploring.</p>
        </div>`;
      }
      if (this.customAnalyzing) {
        return `<div class="coach-box">
          <div class="coach-title">Calculating Best Response…</div>
          <p class="coach-desc">Finding the strongest reply for ${turnName}…</p>
        </div>`;
      }
      if (this.customEval?.bestMoveSan) {
        const evText = formatEval(this.customEval.evalCp, this.customEval.mateIn);
        const pvText = this.customEval.pv?.length ? this.customEval.pv.join(' ') : this.customEval.bestMoveSan;
        const engineLabel = this.customEval.engine === 'stockfish' ? `Stockfish d${this.customEval.depth}` : `Depth ${this.customEval.depth}`;
        return `<div class="coach-box is-good">
          <div class="coach-title">
            <span>Next Best Move for ${turnName}: ${this.customEval.bestMoveSan}</span>
            <span class="badge-class cls-best">${evText} • ${engineLabel}</span>
          </div>
          <p class="coach-desc">Green arrow shows ${turnName}’s strongest reply. Line: <strong style="font-family: var(--font-mono);">${pvText}</strong></p>
        </div>`;
      }
      return `<div class="coach-box">
        <div class="coach-title">Custom Game Reviewer</div>
        <p class="coach-desc">Move any piece on the board for White or Black. After each move, the engine automatically shows the opposing player’s next best move.</p>
      </div>`;
    }

    if (!this.review) {
      return `<div class="coach-box">
        <div class="coach-title">Ready to Review</div>
        <p class="coach-desc">Paste your Chess.com PGN or pick a sample game, then click <strong>Analyze Game</strong> to evaluate every move and generate custom puzzles.</p>
      </div>`;
    }
    if (this.currentPly === 0) {
      return `<div class="coach-box">
        <div class="coach-title">Starting Position</div>
        <p class="coach-desc">Use the arrow keys or move list to step through the game. Green arrows highlight missed best moves.</p>
      </div>`;
    }
    const m = this.review.moves[this.currentPly - 1];
    const cls = m.classification;
    const boxTone =
      cls.key === 'brilliant' || cls.key === 'great' || cls.key === 'best' || cls.key === 'excellent' || cls.key === 'good'
        ? 'is-good'
        : cls.key === 'blunder' || cls.key === 'mistake'
        ? 'is-bad'
        : '';

    return `<div class="coach-box ${boxTone}">
      <div class="coach-title">
        <span>${m.moveNumber}${m.color === 'w' ? '.' : '...'} ${m.san} — ${cls.label}</span>
        <span class="badge-class cls-${cls.key}">${cls.symbol} ${formatEval(m.evalAfter.evalCp, m.evalAfter.mateIn)}</span>
      </div>
      <p class="coach-desc">${cls.reason}</p>
    </div>`;
  }

  renderMoveRows() {
    if (this.importMode === 'custom') {
      const hist = this.customChess.history();
      if (hist.length === 0) {
        return '<div class="empty-state" style="padding: 1rem;">Move a piece on the board to start reviewing.</div>';
      }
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

    if (!this.parsedGame) return '<div class="empty-state">No game loaded.</div>';
    const moves = this.review ? this.review.moves : this.parsedGame.moves;
    let html = '';
    for (let i = 0; i < moves.length; i += 2) {
      const wMove = moves[i];
      const bMove = moves[i + 1];
      const wBadge = wMove.classification
        ? `<span class="badge-class cls-${wMove.classification.key}">${wMove.classification.symbol}</span>`
        : '';
      const bBadge =
        bMove && bMove.classification
          ? `<span class="badge-class cls-${bMove.classification.key}">${bMove.classification.symbol}</span>`
          : '';

      html += `<div class="move-row">
        <div class="move-num">${wMove.moveNumber}.</div>
        <div class="move-cell ${this.currentPly === i + 1 ? 'active' : ''}" data-ply="${i + 1}">
          <span>${wMove.san}</span>${wBadge}
        </div>
        <div class="move-cell ${bMove && this.currentPly === i + 2 ? 'active' : ''}" data-ply="${bMove ? i + 2 : ''}">
          ${bMove ? `<span>${bMove.san}</span>${bBadge}` : ''}
        </div>
      </div>`;
    }
    return html;
  }

  render() {
    const headers = this.parsedGame?.headers || {
      white: 'White',
      black: 'Black',
      whiteElo: '?',
      blackElo: '?',
    };
    const topPlayer =
      this.orientation === 'w'
        ? { name: headers.black, elo: headers.blackElo, color: 'b' }
        : { name: headers.white, elo: headers.whiteElo, color: 'w' };
    const botPlayer =
      this.orientation === 'w'
        ? { name: headers.white, elo: headers.whiteElo, color: 'w' }
        : { name: headers.black, elo: headers.blackElo, color: 'b' };

    const ev = this.getCurrentEval();
    const winPct = ev.mateIn !== null && ev.mateIn !== undefined ? (ev.mateIn > 0 ? 98 : 2) : cpToWinPct(ev.evalCp);
    const displayPct = this.orientation === 'w' ? winPct : 100 - winPct;
    const evalText = formatEval(ev.evalCp, ev.mateIn);

    this.root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Game Review &amp; Puzzle Studio</h1>
          <p class="page-subtitle">Paste your Chess.com PGN game code or fetch by username to spot blunders and turn them into training puzzles.</p>
        </div>
      </div>

      <div class="study-grid">
        <div class="board-column">
          <div class="player-strip">
            <span class="player-name"><span class="player-dot ${topPlayer.color}"></span>${topPlayer.name}</span>
            <span class="player-elo">${topPlayer.elo}</span>
          </div>

          <div class="board-with-eval">
            <div class="eval-bar-wrap" title="Engine Evaluation">
              <span class="eval-bar-label top" id="eval-label-top">${winPct < 50 ? evalText : ''}</span>
              <div class="eval-bar-white" id="eval-bar-white" style="height: ${Math.max(4, Math.min(96, displayPct))}%"></div>
              <span class="eval-bar-label bottom" id="eval-label-bottom">${winPct >= 50 ? evalText : ''}</span>
            </div>
            <div class="board-mount" id="review-board-mount"></div>
          </div>

          <div class="player-strip">
            <span class="player-name"><span class="player-dot ${botPlayer.color}"></span>${botPlayer.name}</span>
            <span class="player-elo">${botPlayer.elo}</span>
          </div>

          <div class="board-toolbar">
            <div class="nav-controls">
              <button class="btn btn-sm" id="btn-first" title="Start">|&lt;</button>
              <button class="btn btn-sm" id="btn-prev" title="Previous move">&lt;</button>
              <button class="btn btn-sm" id="btn-next" title="Next move">&gt;</button>
              <button class="btn btn-sm" id="btn-last" title="End">&gt;|</button>
            </div>
            <button class="btn btn-sm" id="btn-flip">Flip Board</button>
          </div>
        </div>

        <div>
          <div class="panel">
            <div class="panel-title" style="${this.importCollapsed ? 'margin-bottom: 0;' : ''}">
              <span>${this.importCollapsed ? `${headers.white} vs ${headers.black}` : 'Game Reviewer'}</span>
              ${
                this.importCollapsed
                  ? `<button class="btn btn-sm" id="btn-toggle-import">Import / Custom Board</button>`
                  : `<div class="segmented">
                      <button class="segmented-btn ${this.importMode === 'pgn' ? 'active' : ''}" data-import-mode="pgn">Paste PGN</button>
                      <button class="segmented-btn ${this.importMode === 'username' ? 'active' : ''}" data-import-mode="username">Chess.com User</button>
                      <button class="segmented-btn ${this.importMode === 'custom' ? 'active' : ''}" data-import-mode="custom">Custom Board</button>
                    </div>`
              }
            </div>

            ${
              this.importCollapsed
                ? ''
                : `
            ${
              this.importMode === 'custom'
                ? `
              <p style="font-size: 0.83rem; color: var(--text-secondary); margin: 0 0 0.75rem;">
                Move pieces freely for White or Black. After every move, the engine automatically shows the opposing player’s next best move with a green arrow.
              </p>
              <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
                <button class="btn btn-sm btn-primary" id="btn-custom-play-best" ${!this.customEval?.bestMoveSan || this.customAnalyzing ? 'disabled' : ''}>Play Best Reply</button>
                <button class="btn btn-sm" id="btn-custom-undo" ${this.customChess.history().length === 0 ? 'disabled' : ''}>Undo</button>
                <button class="btn btn-sm" id="btn-custom-reset">Reset</button>
                <button class="btn btn-sm btn-success" id="btn-custom-full-review" ${this.customChess.history().length < 2 ? 'disabled' : ''}>Full Review →</button>
              </div>
            `
                : this.importMode === 'pgn'
                ? `
              <textarea id="pgn-textarea" class="textarea-pgn" placeholder="Paste your Chess.com PGN code here...">${this.pgnInput}</textarea>
              <div class="chip-list">
                ${SAMPLE_GAMES.map(
                  (g) => `<button class="chip-btn" data-sample-id="${g.id}" title="${g.subtitle}">${g.label}</button>`
                ).join('')}
              </div>
              <div style="margin-top: 0.85rem; display: flex; gap: 0.6rem; align-items: center;">
                <button class="btn btn-primary" id="btn-analyze" ${this.isAnalyzing ? 'disabled' : ''}>
                  ${this.isAnalyzing ? 'Analyzing…' : 'Analyze Game'}
                </button>
                ${
                  this.parsedGame?.headers?.opening
                    ? `<span style="font-size: 0.8rem; color: var(--text-secondary);">${this.parsedGame.headers.eco ? this.parsedGame.headers.eco + ' • ' : ''}${this.parsedGame.headers.opening}</span>`
                    : ''
                }
              </div>
            `
                : `
              <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
                <input id="chesscom-user" class="input-field" style="flex: 1; min-width: 150px;" type="text" placeholder="Enter Chess.com username" value="${this.usernameInput}" />
                <button class="btn btn-primary" id="btn-fetch-user" ${this.isFetching ? 'disabled' : ''}>
                  ${this.isFetching ? 'Loading…' : 'Fetch'}
                </button>
                <button class="btn btn-sm" id="btn-set-default-user" title="Save as default Chess.com account">
                  ${this.defaultUsername && this.defaultUsername.toLowerCase() === this.usernameInput.trim().toLowerCase() ? '✓ Default' : 'Set Default'}
                </button>
              </div>
              ${
                this.defaultUsername
                  ? `<div style="margin-top: 0.45rem; display: flex; align-items: center; justify-content: space-between; font-size: 0.78rem; color: var(--text-secondary);">
                      <span>Default account: <strong style="color: var(--accent-amber);">${this.defaultUsername}</strong> (auto-loads on open)</span>
                      <button class="btn btn-sm" id="btn-clear-default-user" style="padding: 0.12rem 0.45rem; font-size: 0.74rem;">Clear</button>
                    </div>`
                  : ''
              }
              ${
                this.fetchedGames.length > 0
                  ? `<div class="item-list" style="margin-top: 0.75rem; max-height: 200px;">
                      ${this.fetchedGames
                        .map(
                          (g, idx) => `
                        <button class="item-card" data-fetched-idx="${idx}">
                          <div class="item-card-top">
                            <span>${g.white.username} (${g.white.rating}) vs ${g.black.username} (${g.black.rating})</span>
                            <span style="font-family: var(--font-mono); font-size: 0.76rem; color: var(--accent-amber);">${g.time_class || 'chess'}</span>
                          </div>
                          <div class="item-card-sub">Click to load &amp; analyze this game</div>
                        </button>`
                        )
                        .join('')}
                    </div>`
                  : `<p style="font-size: 0.82rem; color: var(--text-secondary); margin: 0.65rem 0 0;">${this.isFetching ? 'Fetching recent games…' : 'Pulls your 15 most recent public games directly from Chess.com.'}</p>`
              }
            `
            }
            `
            }

            ${
              this.isAnalyzing
                ? `<div style="margin-top: 0.85rem;">
                    <div id="review-progress-label" style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.35rem;">
                      Analyzing position ${this.progress.done} of ${this.progress.total}…
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" id="review-progress-fill" style="width: ${this.progress.total ? Math.round((this.progress.done / this.progress.total) * 100) : 5}%"></div>
                    </div>
                  </div>`
                : ''
            }

            ${this.errorMsg ? `<div class="alert-inline alert-error">${this.errorMsg}</div>` : ''}
          </div>

          <div class="panel">
            ${
              this.review
                ? `
              <div class="accuracy-row">
                <div class="accuracy-card">
                  <div>
                    <div style="font-size: 0.76rem; color: var(--text-secondary);">White Accuracy</div>
                    <div style="font-size: 0.85rem; font-weight: 600;">${headers.white}</div>
                  </div>
                  <div class="accuracy-score" style="color: var(--text-primary);">${this.review.summary.whiteAccuracy}%</div>
                </div>
                <div class="accuracy-card">
                  <div>
                    <div style="font-size: 0.76rem; color: var(--text-secondary);">Black Accuracy</div>
                    <div style="font-size: 0.85rem; font-weight: 600;">${headers.black}</div>
                  </div>
                  <div class="accuracy-score" style="color: var(--accent-amber);">${this.review.summary.blackAccuracy}%</div>
                </div>
              </div>
            `
                : ''
            }

            <div id="coach-callout">${this.renderCoachHtml()}</div>

            <div class="move-list-scroll">${this.renderMoveRows()}</div>

            ${
              this.review
                ? `
              <div style="margin-top: 0.95rem; padding-top: 0.85rem; border-top: 1px solid var(--border-subtle); display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 0.45rem;">
                  <select id="puzzle-side-select" class="select-compact" title="Which side's mistakes to turn into puzzles">
                    <option value="both" ${this.puzzleSide === 'both' ? 'selected' : ''}>Both Sides</option>
                    <option value="w" ${this.puzzleSide === 'w' ? 'selected' : ''}>White Mistakes</option>
                    <option value="b" ${this.puzzleSide === 'b' ? 'selected' : ''}>Black Mistakes</option>
                  </select>
                  <button class="btn btn-success" id="btn-make-puzzles">Turn Mistakes into Puzzles</button>
                </div>
                ${
                  this.puzzleNotice
                    ? `<button class="btn btn-sm btn-primary" id="btn-go-puzzles">Practice My Puzzles →</button>`
                    : ''
                }
              </div>
              ${this.puzzleNotice ? `<div class="alert-inline alert-success">${this.puzzleNotice}</div>` : ''}
            `
                : ''
            }
          </div>

          <div class="panel">
            <div class="panel-title">
              <span>Analyzed Games (${this.analyzedGames.length})</span>
              <span style="font-size: 0.76rem; color: var(--text-secondary);">Saved locally on your device</span>
            </div>
            ${
              this.analyzedGames.length === 0
                ? `<div class="empty-state" style="padding: 1rem;">No analyzed games saved yet. Analyze any game to save it here for instant review!</div>`
                : `<div class="item-list" style="max-height: 220px;">
                    ${this.analyzedGames
                      .map((item) => {
                        const h = item.review.headers;
                        const s = item.review.summary;
                        return `<div class="item-card" data-saved-review-id="${item.id}">
                          <div class="item-card-top">
                            <span>${h.white} vs ${h.black}</span>
                            <span style="display: flex; align-items: center; gap: 0.4rem;">
                              <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-amber);">${s.whiteAccuracy}% / ${s.blackAccuracy}%</span>
                              <button class="btn btn-sm" data-delete-review-id="${item.id}" title="Remove saved game" style="padding: 0.1rem 0.4rem;">×</button>
                            </span>
                          </div>
                          <div class="item-card-sub">
                            ${h.result} • ${item.review.moves.length} plies${h.opening ? ` • ${h.opening}` : ''}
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

    // Mount Board
    const boardMount = this.root.querySelector('#review-board-mount');
    const isCustom = this.importMode === 'custom';
    const fen = isCustom
      ? this.customChess.fen()
      : this.parsedGame
      ? this.parsedGame.fens[this.currentPly]
      : undefined;
    const lastMove = isCustom
      ? this.customLastMove
      : this.parsedGame && this.currentPly > 0
      ? {
          from: this.parsedGame.moves[this.currentPly - 1].from,
          to: this.parsedGame.moves[this.currentPly - 1].to,
        }
      : null;

    const moveBadge = this.getCurrentMoveBadge();
    this.board = new ChessBoard(boardMount, {
      fen,
      orientation: this.orientation,
      interactive: isCustom,
      lastMove,
      arrows: this.getCurrentArrows(),
      moveBadge,
      showBadgePopup: this.shouldAutoShowPopup(moveBadge),
      onMove: isCustom ? (mv) => this.handleCustomMove(mv) : null,
    });

    this.bindEvents();
  }

  bindEvents() {
    this.root.querySelector('#btn-first')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (this.importMode === 'custom') this.customGoFirst();
      else this.goToPly(0);
    });
    this.root.querySelector('#btn-prev')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (this.importMode === 'custom') this.customUndo();
      else this.goToPly(this.currentPly - 1);
    });
    this.root.querySelector('#btn-next')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (this.importMode === 'custom') this.customRedo();
      else this.goToPly(this.currentPly + 1);
    });
    this.root.querySelector('#btn-last')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (this.importMode === 'custom') this.customGoLast();
      else this.goToPly(this.parsedGame ? this.parsedGame.moves.length : 0);
    });
    this.root.querySelector('#btn-flip')?.addEventListener('click', () => {
      this.orientation = this.orientation === 'w' ? 'b' : 'w';
      this.render();
    });
    this.root.querySelector('#btn-toggle-import')?.addEventListener('click', () => {
      this.importCollapsed = false;
      this.render();
    });

    this.root.querySelector('#btn-custom-play-best')?.addEventListener('click', () => this.playCustomBestReply());
    this.root.querySelector('#btn-custom-undo')?.addEventListener('click', () => this.customUndo());
    this.root.querySelector('#btn-custom-reset')?.addEventListener('click', () => this.customReset());
    this.root.querySelector('#btn-custom-full-review')?.addEventListener('click', () => {
      const pgn = this.customChess.pgn();
      if (pgn) {
        this.pgnInput = pgn;
        this.importMode = 'pgn';
        this.startReview(pgn);
      }
    });

    this.root.querySelectorAll('[data-import-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.importMode = btn.dataset.importMode;
        this.errorMsg = '';
        this.render();
      });
    });

    const pgnArea = this.root.querySelector('#pgn-textarea');
    pgnArea?.addEventListener('input', (e) => {
      this.pgnInput = e.target.value;
    });

    this.root.querySelectorAll('[data-sample-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = SAMPLE_GAMES.find((g) => g.id === btn.dataset.sampleId);
        if (found) {
          this.pgnInput = found.pgn;
          this.startReview(found.pgn);
        }
      });
    });

    this.root.querySelector('#btn-analyze')?.addEventListener('click', () => {
      this.startReview(this.pgnInput);
    });

    const userField = this.root.querySelector('#chesscom-user');
    userField?.addEventListener('input', (e) => {
      this.usernameInput = e.target.value;
    });
    userField?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.handleFetchUsername();
    });
    this.root.querySelector('#btn-fetch-user')?.addEventListener('click', () => this.handleFetchUsername());

    this.root.querySelector('#btn-set-default-user')?.addEventListener('click', () => {
      const clean = this.usernameInput.trim();
      if (!clean) return;
      this.defaultUsername = clean;
      savePrefs({ defaultChessComUser: clean });
      this.handleFetchUsername();
    });

    this.root.querySelector('#btn-clear-default-user')?.addEventListener('click', () => {
      this.defaultUsername = '';
      savePrefs({ defaultChessComUser: '' });
      this.render();
    });

    this.root.querySelectorAll('[data-saved-review-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-delete-review-id]')) return;
        const found = this.analyzedGames.find((x) => x.id === card.dataset.savedReviewId);
        if (found) this.loadSavedReview(found);
      });
    });

    this.root.querySelectorAll('[data-delete-review-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.analyzedGames = deleteAnalyzedGame(btn.dataset.deleteReviewId);
        this.render();
      });
    });

    this.root.querySelectorAll('[data-fetched-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = this.fetchedGames[Number(btn.dataset.fetchedIdx)];
        if (g && g.pgn) {
          this.pgnInput = g.pgn;
          this.importMode = 'pgn';
          this.startReview(g.pgn);
        }
      });
    });

    this.root.querySelectorAll('.move-cell[data-ply]').forEach((cell) => {
      cell.addEventListener('click', () => {
        const ply = Number(cell.dataset.ply);
        if (!Number.isNaN(ply)) this.goToPly(ply);
      });
    });

    this.root.querySelector('#puzzle-side-select')?.addEventListener('change', (e) => {
      this.puzzleSide = e.target.value;
    });
    this.root.querySelector('#btn-make-puzzles')?.addEventListener('click', () => this.handleTurnIntoPuzzles());
    this.root.querySelector('#btn-go-puzzles')?.addEventListener('click', () => {
      if (this.onNavigateToPuzzles) this.onNavigateToPuzzles('game');
    });
  }
}

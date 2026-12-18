import './style.css';
import { GameReviewPage } from './pages/GameReviewPage.js';
import { PuzzlesPage } from './pages/PuzzlesPage.js';
import { OpeningsPage } from './pages/OpeningsPage.js';
import { BotPage } from './pages/BotPage.js';
import { CURATED_PUZZLES } from './data/puzzles.js';
import { getPrefs, getSavedGamePuzzles, savePrefs } from './utils/storage.js';
import { isMuted, setMuted } from './utils/sound.js';

const app = document.querySelector('#app');

const prefs = getPrefs();
document.documentElement.setAttribute('data-board-theme', prefs.boardTheme || 'walnut');
setMuted(Boolean(prefs.muted));

let activeTab = 'review'; // 'review' | 'puzzles' | 'openings' | 'bot'
let activePage = null;

function renderShell() {
  const savedCount = getSavedGamePuzzles().length;
  const totalPuzzles = savedCount + CURATED_PUZZLES.length;

  app.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" id="brand-home">
            <div class="brand-mark">♞</div>
            <span class="brand-name">Athena Chess</span>
          </a>

          <nav class="nav-tabs" aria-label="Primary Navigation">
            <button class="nav-tab ${activeTab === 'review' ? 'active' : ''}" data-tab="review">
              Review
            </button>
            <button class="nav-tab ${activeTab === 'puzzles' ? 'active' : ''}" data-tab="puzzles">
              Puzzles <span class="nav-badge" id="nav-puzzle-count">${totalPuzzles}</span>
            </button>
            <button class="nav-tab ${activeTab === 'openings' ? 'active' : ''}" data-tab="openings">
              Openings
            </button>
            <button class="nav-tab ${activeTab === 'bot' ? 'active' : ''}" data-tab="bot">
              Play Bot
            </button>
          </nav>

          <div class="topbar-controls">
            <button class="btn btn-sm btn-primary" id="btn-install-app" style="display: none;">Install App</button>
            <select id="board-theme-select" class="select-compact" title="Board Theme">
              <option value="walnut" ${prefs.boardTheme === 'walnut' ? 'selected' : ''}>Walnut</option>
              <option value="emerald" ${prefs.boardTheme === 'emerald' ? 'selected' : ''}>Emerald</option>
              <option value="slate" ${prefs.boardTheme === 'slate' ? 'selected' : ''}>Slate</option>
            </select>
            <button class="icon-btn" id="btn-sound-toggle" title="Toggle Sound">
              ${isMuted() ? 'Sound: Off' : 'Sound: On'}
            </button>
          </div>
        </div>
      </header>

      <main class="main-wrap" id="page-root"></main>
    </div>
  `;

  app.querySelector('#brand-home').addEventListener('click', (e) => {
    e.preventDefault();
    switchTab('review');
  });

  app.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  app.querySelector('#board-theme-select').addEventListener('change', (e) => {
    const theme = e.target.value;
    document.documentElement.setAttribute('data-board-theme', theme);
    savePrefs({ boardTheme: theme });
  });

  app.querySelector('#btn-sound-toggle').addEventListener('click', (e) => {
    const next = !isMuted();
    setMuted(next);
    savePrefs({ muted: next });
    e.currentTarget.textContent = next ? 'Sound: Off' : 'Sound: On';
  });

  app.querySelector('#btn-install-app')?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    const btn = app.querySelector('#btn-install-app');
    if (btn) btn.style.display = 'none';
  });
}

let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const btn = document.querySelector('#btn-install-app');
  if (btn) btn.style.display = 'inline-flex';
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

function updatePuzzleBadge() {
  const badge = document.querySelector('#nav-puzzle-count');
  if (badge) {
    badge.textContent = String(getSavedGamePuzzles().length + CURATED_PUZZLES.length);
  }
}

function mountPage(options = {}) {
  if (activePage && typeof activePage.destroy === 'function') {
    activePage.destroy();
  }
  const pageRoot = document.querySelector('#page-root');
  if (!pageRoot) return;

  if (activeTab === 'review') {
    activePage = new GameReviewPage(pageRoot, {
      initialPgn: options.initialPgn || null,
      onNavigateToPuzzles: (filter = 'game') => {
        switchTab('puzzles', { initialFilter: filter });
      },
      onPuzzleCountChange: updatePuzzleBadge,
    });
  } else if (activeTab === 'puzzles') {
    activePage = new PuzzlesPage(pageRoot, {
      initialFilter: options.initialFilter || 'path',
      onPuzzleCountChange: updatePuzzleBadge,
    });
  } else if (activeTab === 'openings') {
    activePage = new OpeningsPage(pageRoot, {
      onPracticeVsBot: (openingId, variationId) => {
        switchTab('bot', { initialOpeningId: openingId, initialVariationId: variationId });
      },
    });
  } else if (activeTab === 'bot') {
    activePage = new BotPage(pageRoot, {
      initialOpeningId: options.initialOpeningId || 'any',
      initialVariationId: options.initialVariationId || '',
      onSendToReview: (pgn) => {
        switchTab('review', { initialPgn: pgn });
      },
    });
  }
}

function switchTab(tab, options = {}) {
  activeTab = tab;
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  mountPage(options);
}

renderShell();
mountPage();

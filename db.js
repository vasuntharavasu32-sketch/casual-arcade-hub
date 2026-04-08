/**
 * app.js — Main application logic.
 * Handles UI state, auth flow, leaderboard rendering,
 * game launching, and cross-frame score messaging.
 *
 * Depends on: db.js  |  games.js
 */

/* =========================================================
   State
   ========================================================= */
let currentUser = null;

/* =========================================================
   DOM references
   ========================================================= */
const authModal       = document.getElementById('authModal');
const authButtonsEl   = document.getElementById('authButtons');
const userInfoEl      = document.getElementById('userInfo');
const usernameDisplay = document.getElementById('usernameDisplay');
const modalTitle      = document.getElementById('modalTitle');
const authUsernameEl  = document.getElementById('authUsername');
const authPasswordEl  = document.getElementById('authPassword');
const authErrorEl     = document.getElementById('authError');
const leaderboardBody = document.getElementById('leaderboardBody');
const gameContainer   = document.getElementById('gameContainer');
const gameIframe      = document.getElementById('gameIframe');
const gameTitleEl     = document.getElementById('gameTitle');

/* =========================================================
   Auth UI
   ========================================================= */
let modalMode = 'login'; // 'login' | 'signup'

function updateAuthUI() {
  if (currentUser) {
    authButtonsEl.style.display = 'none';
    userInfoEl.style.display = 'flex';
    usernameDisplay.textContent = currentUser;
  } else {
    authButtonsEl.style.display = 'flex';
    userInfoEl.style.display = 'none';
  }
}

function openAuthModal(mode) {
  modalMode = mode;
  modalTitle.textContent = mode === 'login' ? 'Login' : 'Sign Up';
  authUsernameEl.value = '';
  authPasswordEl.value = '';
  authErrorEl.textContent = '';
  authModal.classList.add('active');
  authUsernameEl.focus();
}

function closeAuthModal() {
  authModal.classList.remove('active');
}

function handleAuthConfirm() {
  const username = authUsernameEl.value.trim();
  const password = authPasswordEl.value.trim();

  if (!username || !password) {
    authErrorEl.textContent = 'Please fill in all fields.';
    return;
  }

  const result =
    modalMode === 'signup'
      ? signupUser(username, password)
      : loginUser(username, password);

  if (result.success) {
    currentUser = result.username || username;
    updateAuthUI();
    closeAuthModal();
    refreshLeaderboardUI();
  } else {
    authErrorEl.textContent = result.error;
  }
}

// Button bindings
document.getElementById('loginBtn').addEventListener('click',  () => openAuthModal('login'));
document.getElementById('signupBtn').addEventListener('click', () => openAuthModal('signup'));
document.getElementById('modalCloseBtn').addEventListener('click', closeAuthModal);
document.getElementById('modalConfirmBtn').addEventListener('click', handleAuthConfirm);

// Close modal on backdrop click
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) closeAuthModal();
});

// Allow Enter key to confirm
[authUsernameEl, authPasswordEl].forEach((el) => {
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAuthConfirm();
  });
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  currentUser = null;
  updateAuthUI();
  refreshLeaderboardUI();
});

/* =========================================================
   Leaderboard
   ========================================================= */
function refreshLeaderboardUI() {
  const topScores = getLeaderboard();

  if (topScores.length === 0) {
    leaderboardBody.innerHTML =
      '<tr><td colspan="4" style="color:#8e9aaf;">No scores yet — play a game!</td></tr>';
    return;
  }

  const medalMap = { 0: '🥇', 1: '🥈', 2: '🥉' };

  leaderboardBody.innerHTML = topScores
    .map((entry, idx) => {
      const medal = medalMap[idx] || '';
      return `
        <tr>
          <td>${medal} ${idx + 1}</td>
          <td>${escapeHtml(entry.username)}</td>
          <td>${escapeHtml(entry.game)}</td>
          <td><strong>${entry.score}</strong></td>
        </tr>`;
    })
    .join('');
}

/* =========================================================
   Game launcher
   ========================================================= */
const GAME_BUILDERS = {
  tictactoe: buildTicTacToeGame,
  snake:     buildSnakeGame,
  memory:    buildMemoryGame,
};

function openGame(gameType) {
  const builder = GAME_BUILDERS[gameType];
  if (!builder) return;

  gameIframe.srcdoc = builder();
  gameTitleEl.textContent =
    gameType.charAt(0).toUpperCase() + gameType.slice(1);
  gameContainer.classList.add('open');
  gameContainer.focus();
}

function closeGame() {
  gameContainer.classList.remove('open');
  // Clear iframe to stop any running game loops
  gameIframe.srcdoc = '';
}

document.querySelectorAll('.game-card').forEach((card) => {
  card.addEventListener('click', () => openGame(card.dataset.game));
});

document.getElementById('closeGameBtn').addEventListener('click', closeGame);

// Close game on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && gameContainer.classList.contains('open')) {
    closeGame();
  }
});

/* =========================================================
   Cross-frame score messages
   ========================================================= */
window.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'saveScore') return;

  if (!currentUser) {
    alert('Please log in to save your score!');
    return;
  }

  const { game, score } = event.data;
  if (typeof game !== 'string' || typeof score !== 'number') return;

  saveScore(currentUser, game, score);
  refreshLeaderboardUI();
});

/* =========================================================
   Bootstrap
   ========================================================= */
initDB();
refreshLeaderboardUI();
updateAuthUI();

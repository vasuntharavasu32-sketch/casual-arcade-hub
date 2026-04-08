/**
 * db.js — Mock backend using localStorage
 * Simulates a simple JSON database for users and scores.
 */

const DB_KEYS = {
  USERS: "arcade_users",
  SCORES: "arcade_scores",
};

/** Initialise storage if not already present */
function initDB() {
  if (!localStorage.getItem(DB_KEYS.USERS)) {
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_KEYS.SCORES)) {
    localStorage.setItem(DB_KEYS.SCORES, JSON.stringify([]));
  }
}

/* ── User helpers ─────────────────────────────────────────── */

function getUsers() {
  return JSON.parse(localStorage.getItem(DB_KEYS.USERS)) || [];
}

function saveUsers(users) {
  localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
}

/**
 * Register a new user.
 * @returns {{ success: boolean, error?: string }}
 */
function signupUser(username, password) {
  const users = getUsers();
  if (users.find((u) => u.username === username)) {
    return { success: false, error: "Username already exists" };
  }
  users.push({ username, password });
  saveUsers(users);
  return { success: true };
}

/**
 * Authenticate an existing user.
 * @returns {{ success: boolean, username?: string, error?: string }}
 */
function loginUser(username, password) {
  const users = getUsers();
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (user) return { success: true, username };
  return { success: false, error: "Invalid username or password" };
}

/* ── Score helpers ────────────────────────────────────────── */

function getScores() {
  return JSON.parse(localStorage.getItem(DB_KEYS.SCORES)) || [];
}

function saveScores(scores) {
  localStorage.setItem(DB_KEYS.SCORES, JSON.stringify(scores));
}

/**
 * Persist a score entry for the given user + game.
 */
function saveScore(username, game, score) {
  let scores = getScores();
  scores.push({ username, game, score, timestamp: Date.now() });

  // Keep storage lean — cap at 200, trim to 150
  if (scores.length > 200) {
    scores = scores.slice(-150);
  }
  saveScores(scores);
  return true;
}

/**
 * Return the top-10 best scores (one entry per player per game).
 * @param {string|null} gameFilter  Optional game name to filter by.
 */
function getLeaderboard(gameFilter = null) {
  let scores = getScores();

  if (gameFilter) {
    scores = scores.filter((s) => s.game === gameFilter);
  }

  // Sort highest first
  scores.sort((a, b) => b.score - a.score);

  // Deduplicate: keep only the best score per player+game combination
  const seen = new Set();
  const unique = [];
  for (const sc of scores) {
    const key = `${sc.username}_${sc.game}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(sc);
    }
  }

  return unique.slice(0, 10);
}

/* ── Security helper ──────────────────────────────────────── */

/** Escape HTML special characters to prevent XSS in dynamic content. */
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => {
    switch (m) {
      case "&":  return "&amp;";
      case "<":  return "&lt;";
      case ">":  return "&gt;";
      case '"':  return "&quot;";
      case "'":  return "&#39;";
      default:   return m;
    }
  });
}

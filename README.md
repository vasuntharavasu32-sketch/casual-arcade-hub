# 🎮 Casual Arcade Hub

A retro-modern browser arcade with three classic games, user authentication, and a live leaderboard — all running from plain HTML, CSS, and JavaScript with **no build tools or dependencies**.

---

## 📁 Project Structure

```
casual-arcade-hub/
├── index.html          ← Main page (navbar, game grid, leaderboard)
├── css/
│   └── style.css       ← All styles (variables, layout, components)
└── js/
    ├── db.js           ← Mock backend (localStorage helpers)
    ├── games.js        ← Self-contained HTML game builders
    └── app.js          ← UI logic, auth, leaderboard, game launcher
```

---

## 🕹️ Games

| Game | How to Score |
|------|-------------|
| **Tic Tac Toe** | Win = 10 pts · Tie = 5 pts |
| **Snake** | 1 pt per apple eaten |
| **Memory Cards** | 10 pts per matched pair (max 80) |

---

## 🚀 How to Run

### Option 1 — Open directly (quickest)

Just double-click `index.html` in your file explorer. It opens in your browser with no setup.

> ⚠️ Some browsers block `localStorage` on `file://` URLs. If scores don't save, use one of the server options below.

### Option 2 — VS Code Live Server

1. Install the **Live Server** extension in VS Code.
2. Right-click `index.html` → **Open with Live Server**.

### Option 3 — Python (any machine)

```bash
# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080
```

Then visit [http://localhost:8080](http://localhost:8080).

### Option 4 — Node.js

```bash
npx serve .
```

---

## ✨ Features

- 🔐 **Auth** — Sign up & log in (stored in `localStorage`)
- 🏆 **Leaderboard** — Top 10 scores across all games, deduplicated per player
- 🎮 **3 Games** — Tic Tac Toe, Snake, Memory Cards
- 📱 **Responsive** — Works on mobile and desktop
- 🌑 **Dark theme** — Glassmorphism UI with neon accents

---

## 🛠️ Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Custom properties, glassmorphism, grid layout, animations
- **Vanilla JavaScript** — No frameworks, no build step
- **localStorage** — Persistent mock database
- **Font Awesome 6** — Icons
- **Google Fonts (Inter)** — Typography

---

## 📄 License

MIT — free to use and modify.

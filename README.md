# QZ — Think fast. Prove it.

**QZ** is an interactive, zero-friction quiz arena built by **AD3N1X**, designed around 2025–2026 cognitive science, accessibility (WCAG 2.2 AA+), and the best patterns from leading educational and casual quiz apps (Duolingo, Kahoot!, Blooket, Quizlet, Wordle, and Sporcle).

## Play

- **QZ Web App (Vercel):** https://quiz-app-henna-omega.vercel.app/
- **Live Multiplayer (`qz-live`):** https://qz-live-web.onrender.com/ (also mounted locally at `./qz-live/index.html`)
- **Source code:** https://github.com/Ad3n1x/Quiz-App
- **Research & Product Audit:** [`docs/quiz-app-research-and-roadmap.md`](./docs/quiz-app-research-and-roadmap.md)

## What's inside QZ

### 1. Six Curated Subject Arenas (319 verified questions + explanations: 279 subject + 40 Daily Bank)
- **Mathematics** (`math.html` → `mathquiz.html`, `mathnorm.html`, `mathhard.html`) — 54 questions (18 × 3 tiers)
- **Physics** (`phyquiz.html` → `phyeasy.html`, `phynorm.html`, `phyhard.html`) — 54 questions (18 × 3 tiers)
- **Chemistry** (`chemquiz.html` → `chemeasy.html`, `chemnorm.html`, `chemhard.html`) — 54 questions (18 × 3 tiers)
- **General Knowledge** (`general.html`) — 45 questions (15 × 3 tiers)
- **Biology** (`biology.html`) — 36 questions (12 × 3 tiers)
- **Tech & Logic** (`tech.html`) — 36 questions (12 × 3 tiers)

Every question includes an explanatory `why` answer rationale, optional `hint`, unseen-first rotation, subject×difficulty personal bests, and mastery tracking.

### 2. Unified Accessible Quiz Engine (`js/qz-engine.js`)
- Full keyboard controls (`A–D` / `1–4` answer, `Enter` / `Space` advance, `F` 50:50, `H` Hint, `T` +15s Freeze)
- Lifelines (`50:50`, `Hint`, `+15s Time Freeze`), streak & speed XP multipliers, streak + forgiving **Streak Freeze**
- Untimed Classic mode alongside Timed & 60-second Blitz modes
- Animated SVG score ring, filterable **Answer Review** (`All` / `Missed` / `Bookmarked`), **Retry Missed Only**, spoiler-free `🟩🟥` **Wordle-style Emoji Share Grid**, and **Friend Challenge Duel URLs** (`?c=...`)

### 3. Hub, Daily Challenge & Retention (`index.html`, `js/qz-core.js`)
- Interactive live preview right in the hero (playable without clicking anywhere)
- Deterministic date-seeded **Daily Challenge** (works offline-first) with local + resilient online leaderboard
- **60s Quick Blitz** (5 rapid-fire questions in 60 seconds)
- **Mistakes Book** (automatic weak-spot capture + targeted redemption drills) and **Bookmarks**
- **Dark / Light theme**, zero-dependency **Web Audio micro-sounds** with 1-tap mute, **Achievements**, and **Client-Side SPA transitions** (`qz-spa.js`)

### 4. Serverless-First Custom Quiz Studio & Player (`customquiz.html`, `anscustom.html`)
- Visual A–D click-to-mark editor, per-question explanations, reorder/duplicate/delete, starter templates, JSON import/export, and **My Quizzes** library
- **Zero-dependency instant sharing**: generates both a serverless UTF-8 Base64URL direct play link (`anscustom.html?q=...`) and a `QZ-XXXXXX` access token (synced optionally to cloud Firestore with graceful offline resilience)

### 5. QZ Live Multiplayer, Offline Party & Solo Arcade (`qz-live/`)
- **Live PIN Rooms** (`qz-live/backend/server.js` & `index.ts`): anti-cheat answer sanitization (never leaks answers during active questions), cryptographic `host_key` authorization, room TTL cleanup, avatar picker, session reconnect persistence, Top-3 trophy podium, and instant rematch
- **Offline Party Pass-and-Play**: 2–8 friends sharing one device with zero server required
- **Solo Live Arcade**: Kahoot-style rapid-fire timed speed run with streak multipliers and 2× Clutch Round finale

### 6. AI Quiz Studio (optional, server-side)
- **AI generator** inside Quiz Studio (`customquiz.html`): topic + count + difficulty + language → four-choice questions with explanations and hints, dropped straight into the editor for human review before publishing
- **✨ Explain simpler** in Answer Review: re-explains any question at three levels (plain language → exam wording → deeper mechanism)
- **Strict server-side validation** (`lib/ai-quiz-core.mjs`): the model must return the answer *text*, QZ computes the index itself; questions that fail the four-distinct-options check are dropped, not patched
- **Built for free models only**: free-only mode by default (paid providers are ignored unless you opt in), **Groq as the main provider** with Gemini / OpenRouter `:free` / GitHub Models / Hugging Face / keyless local `Ollama` as the reserve (`QZ_AI_ORDER` reorders, `QZ_AI_PROVIDER` pins one), automatic model fallback on 429/404 **and** provider fallback so a second free key rescues a dry quota, a cap on provider calls per request and a 10-minute response cache so a small daily quota is not burned
- **Zero dependencies, key-safe, crash-safe**: per-IP rate limited, keys never leave the server, and the whole app keeps working untouched when no key is present
- **Demo mode** with real sample questions so the feature can be reviewed with no credentials at all
- Full guide: [`docs/ai-quiz-studio.md`](./docs/ai-quiz-studio.md)

## Run locally

The main QZ Hub is a zero-build static web app. Serve the repository root with any static HTTP server:

```bash
git clone https://github.com/Ad3n1x/Quiz-App.git
cd Quiz-App
python3 -m http.server 3000 --bind 0.0.0.0
```

Then open `http://localhost:3000/` (and `http://localhost:3000/qz-live/` for QZ Live).

To try the AI Quiz Studio locally (this also mounts the `/api/quiz-ai` serverless function):

```bash
node scripts/ai-dev-server.mjs                          # demo mode, no API key needed
GROQ_API_KEY=your_free_key node scripts/ai-dev-server.mjs  # real generation (free tier)
QZ_AI_PROVIDER=ollama node scripts/ai-dev-server.mjs     # local Ollama, unlimited & offline
node scripts/test-ai-quiz-core.mjs                       # validator tests, no network
```

To develop the `qz-live` React/Vite frontend or API backend:

```bash
cd qz-live && npm install && npm run dev
cd qz-live/backend && npm install && node server.js
```

## Author

Built by **AD3N1X** (perfected with deep quiz-app research & engineering).

# CoderCombat

A real-time **1v1 coding & AI quiz duel platform** where learners study bite-sized Markdown lessons, practice with server-graded quizzes, and battle other players (or practice bots) in pixel-art combat.

**Live Demo:** [codercombat.vercel.app](https://codercombat.vercel.app/)

> **Note:** The web application interface and all 12 learning modules are authored in **Indonesian**.

---

## Overview

CoderCombat turns passive reading and solo quiz practice into a structured three-stage loop:

1. **Learn (`/modul`)** — Browse 12 structured learning modules covering Web Development, Computer Science fundamentals, Dart/Flutter, and AI/Machine Learning with syntax-highlighted code blocks.
2. **Practice (`/quiz`)** — Take untimed solo quizzes per module. Answer keys never leave the server; grading and detailed explanations are returned only after submission.
3. **Duel (`/antrean` → `/duel`)** — Challenge opponents in real-time 1v1 matches via public matchmaking, PIN-protected private rooms, or 3 tiers of AI practice bots, complete with animated sprite-sheet fighters (`Samurai` & `Shinobi`).

---

## Key Features

### Learning & Solo Practice
- **12 Curated Modules (133 units, 72 questions)** stored as structured JSON in [`content/`](content/).
- **Safe Markdown Renderer** using `marked`, `marked-highlight`, `highlight.js` (`github-dark`), and `DOMPurify` (media/script tags stripped).
- **Client-Side Module Cache** (`localStorage` with 3-hour TTL and stale-while-revalidate loading) for instant module navigation.
- **Server-Graded Practice Quizzes** (`POST /api/content/modules/:id/grade`) that strip `answerIndex` from module payloads and provide per-question review and explanations on completion.

### Real-Time 1v1 Quiz Duel
- **Three Match Modes:**
  - **Online Matchmaking (Ranked):** Per-module FIFO queue (`QueueManager`). After 30 seconds of waiting, players are offered an instant fallback match against a bot.
  - **Private Rooms (Unranked):** Generate a 6-character room code + 4-digit numeric PIN (`RoomManager`), hashed server-side with `scrypt` (`crypto.scryptSync`) and verified via `timingSafeEqual`. Rooms expire after 10 minutes and protect against brute-force guessing with rate limiting.
  - **Bot Practice (Unranked):** Instant 1v1 duel against 3 difficulty levels (`mudah`, `sedang`, `susah`) with distinct accuracy targets and simulated thinking delays.
- **Sprite-Sheet Battle Stage:**
  - Custom pixel-art fighters (`Samurai` and `Shinobi`) packed from individual frames via [`scripts/build-sprites.mjs`](scripts/build-sprites.mjs) into `112×112` px cell sprite sheets (`7 columns × 5 rows`: `idle`, `run`, `attack`, `hurt`, `die`).
  - CSS `background-position` frame stepping paired with responsive `--char-cell` sizing and timed round choreography (`run` → `attack` / `hurt` → `die` on knockout or finish).
- **Resilient Match Lifecycle:**
  - Server-authoritative countdown, per-question timer, and early round resolution once both players submit.
  - **Disconnect & Reconnect Handling:** Singleton Socket.IO client survives route transitions; an unexpected disconnect pauses the duel for an 8-second grace period before awarding the match by disconnect.
  - **Forfeit & Match Snapshot:** Players can forfeit mid-match, and every finished match stores a full question-and-answer JSONB snapshot in PostgreSQL (`matches.detail`) for post-match review (`/hasil/:duelId`).

### Auth, Security & Leaderboard
- **Flexible Authentication:** Register with email, unique lowercase username (`^[a-z0-9_]{3,20}$`), password (min 8 chars), and starting duel character; sign in using **either email or username**.
- **Live Username Availability Check** with automatic suffix suggestions (`1`, `2`, `3`, `_id`, `_pro`) and debounced checks on signup and profile edit.
- **Profile Management (`/profil`):** Switch duel character (`Samurai` / `Shinobi`), update username, or change password (rate-limited to 5 attempts/minute).
- **Leaderboard (`/peringkat`):** Powered by PostgreSQL RPC `get_leaderboard(p_module_id)`, filterable across **all modules** or **per module**, sorted by wins then win ratio. Bot and private room matches are excluded from ranked standings.
- **UX Anti-Copy Guard:** Active quiz and duel cards disable text selection, copy/cut, drag, and context menu (`NoCopy`), while keeping post-match and quiz review pages fully selectable for study.

---

## Duel Rules

| Parameter | Value |
|---|---|
| Questions per duel | **5** (randomly shuffled from the module) |
| Starting HP | **100 HP** per player |
| Pre-duel countdown | **5 seconds** |
| Time per question | **15 seconds** |
| Damage penalty | **−20 HP** on wrong answer or timeout (correct answers preserve HP) |
| Disconnect grace period | **8 seconds** |

- A round ends immediately once both players answer or when the 15-second timer hits zero.
- The duel ends when a player reaches **0 HP**, all **5 questions** complete, a player forfeits, or a disconnect exceeds the 8-second grace period.
- **Winner Determination:** Highest remaining HP wins. If both players finish with equal HP, the tie-breaker goes to the player with the **lowest total answering time** (unanswered questions count as 15 seconds).

### Bot Difficulty Profiles

| Level | Correct Answers (out of 5) | Simulated Delay |
|---|---|---|
| `mudah` (Easy) | 2 | 6.0s – 8.0s |
| `sedang` (Medium) | 3 | 5.0s – 8.0s |
| `susah` (Hard) | 5 | 3.0s – 6.0s |

---

## Learning Modules

All content lives as JSON in [`content/`](content/) and is registered in [`shared/constants.ts`](shared/constants.ts):

| Category | Module ID | Title | Units | Questions |
|---|---|---|---|---|
| **Web Basics** | `html-dasar` | HTML Dasar | 6 | 5 |
| | `css-dasar` | CSS Dasar | 7 | 5 |
| | `js-dasar` | JavaScript Dasar | 7 | 5 |
| **CS Fundamentals** | `mathematical` | Mathematical & Logical Thinking | 14 | 6 |
| | `computational` | Computational Thinking | 12 | 5 |
| | `algo-dsa` | Algorithms & Data Structures | 19 | 8 |
| **App Development** | `dart-dasar` | Dart Dasar | 12 | 6 |
| | `flutter-dasar` | Flutter Dasar | 12 | 6 |
| | `flutter-lanjutan` | Flutter Lanjutan | 12 | 6 |
| **AI & ML** | `ai-dasar` | Kecerdasan Artifisial (AI) Dasar | 10 | 6 |
| | `ml-dasar` | Machine Learning Dasar | 12 | 6 |
| | `ai-tools` | AI Tools & Praktik | 10 | 6 |
| **Total** | **12 modules** | | **133** | **72** |

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Monorepo** | pnpm Workspaces (`pnpm@10.13.1`), Node.js `22.14.0`, TypeScript |
| **Frontend (`app/`)** | React 18, Vite 8, React Router v7, Tailwind CSS v3, Zustand v5, Socket.IO Client v4, `@supabase/supabase-js`, `marked`, `marked-highlight`, `highlight.js`, `dompurify`, `lucide-react` |
| **Typography & Theme** | `Pixelify Sans` (display/HUD) + `Atkinson Hyperlegible` (body), custom dark dojo palette |
| **Backend (`server/`)** | Express v4, Socket.IO v4, `@supabase/supabase-js` (service role), `tsx` (dev runner) |
| **Database & Auth** | Supabase PostgreSQL (RLS enabled) + Supabase Auth |
| **Asset Pipeline** | `pngjs` sprite-sheet packer (`scripts/build-sprites.mjs`) |
| **Deployment** | Vercel (`app/vercel.json`) + Railway (`railpack.json`, `mise.toml`) |

---

## Project Structure

```text
CodeCombat/
├── app/                         # Frontend (Vite + React + Tailwind)
│   ├── public/
│   │   └── characters/          # Generated sprite sheets (samurai.png, shinobi.png)
│   ├── src/
│   │   ├── components/          # auth, duel (BattleStage/Character), home, layout, quiz, ui
│   │   ├── hooks/               # useAuth (Zustand), useSocket, useModules
│   │   ├── layouts/             # RootLayout
│   │   ├── lib/                 # characters, content API, markdown, moduleCache, socket, supabase
│   │   ├── pages/               # Home, Daftar, Masuk, Modul, ModulDetail, Quiz*, Antrean, Duel, Hasil, Peringkat, Profil
│   │   └── router.tsx           # Client routes + RequireAuth guards
│   ├── .env.example
│   └── vercel.json              # Vercel SPA rewrite & build config
├── server/                      # Backend (Express + Socket.IO)
│   ├── src/
│   │   ├── lib/                 # contentDir resolver, sliding-window RateLimiter
│   │   ├── middleware/          # Supabase JWT Bearer auth middleware
│   │   ├── routes/              # auth.ts, content.ts, matches.ts
│   │   ├── socket/              # SocketManager, Duel engine, QueueManager, RoomManager, constants
│   │   └── index.ts             # HTTP + Socket.IO server entry
│   └── .env.example
├── shared/                      # Shared TypeScript contracts across app & server
│   ├── constants.ts             # MODULE_IDS, CHARACTER_IDS & type guards
│   └── types.ts                 # Content, grading, duel, socket, room & match interfaces
├── content/                     # 12 JSON module definitions (units + questions)
├── ASSETS-CHARACTERS/           # Source PNG animation frames (Samurai & Shinobi)
├── scripts/
│   └── build-sprites.mjs        # Packs source frames into sprite sheets
├── supabase/
│   └── migrations/              # 001_initial.sql .. 007_leaderboard_module.sql
├── mise.toml                    # Node & pnpm versions for Railpack/Railway
├── railpack.json                # Railway build & start definition
└── pnpm-workspace.yaml
```

---

## API & Real-Time Events

### REST API (`server/src/routes/`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Server health check (`status`, `timestamp`) |
| `GET` | `/api/content/modules` | Public | List metadata & question count for all 12 modules |
| `GET` | `/api/content/modules/:id` | Public | Fetch module units and questions (without `answerIndex`) |
| `POST` | `/api/content/modules/:id/grade` | Bearer JWT | Grade solo quiz answers and return scores + explanations |
| `POST` | `/api/auth/register` | Public | Create Supabase user, insert profile + character, return session |
| `POST` | `/api/auth/login-username` | Public | Sign in with either email or username |
| `GET` | `/api/auth/check-username` | Public | Check username availability and return alternatives |
| `POST` | `/api/auth/username` | Bearer JWT | Update username in `profiles` and `user_metadata` |
| `POST` | `/api/auth/character` | Bearer JWT | Update duel character (`samurai` or `shinobi`) |
| `POST` | `/api/auth/password` | Bearer JWT | Verify current password and update password (rate-limited) |
| `GET` | `/api/matches/:id` | Bearer JWT | Fetch match result & JSONB `detail` (participants only) |

### Socket.IO Events (`server/src/socket/`)

Socket connections authenticate via `socket.handshake.auth.token` (Supabase access token).

- **Client → Server:**
  - `queue:join`, `queue:leave`, `queue:bot`
  - `room:create`, `room:join`, `room:leave`
  - `duel:join`, `duel:answer`, `duel:forfeit`, `duel:leave`
- **Server → Client:**
  - `room:created`, `room:error`
  - `duel:matched`, `duel:state`, `duel:countdown`, `duel:tick`
  - `duel:opponent_answered`, `duel:result`, `duel:paused`, `duel:finished`, `duel:gone`

---

## Database Schema & Migrations

Apply all 7 migrations in [`supabase/migrations/`](supabase/migrations/) in numerical order:

1. `001_initial.sql` — Creates `profiles`, `matches`, RLS policies, and initial `get_leaderboard()`.
2. `002_leaderboard_only_played.sql` — Replaces view with `get_leaderboard()` showing players who have played matches.
3. `003_match_detail.sql` — Adds `detail JSONB` column and `'bot'` reason constraint to `matches`.
4. `004_leaderboard_wins_losses.sql` — Adds `losses` column, excludes `'bot'` matches, orders by wins then win ratio.
5. `005_room_matches.sql` — Adds `'room'` reason constraint and excludes private room matches from leaderboard.
6. `006_character.sql` — Adds `character` column (`samurai` / `shinobi`, default `shinobi`) to `profiles`.
7. `007_leaderboard_module.sql` — Adds optional `p_module_id` filter parameter to `get_leaderboard(TEXT)` and grants `EXECUTE` to `anon` and `authenticated`.

---

## Local Development Setup

### Prerequisites
- **Node.js** `22.14.0` (or Node 22+)
- **pnpm** `10.13.1`
- A **Supabase** project (free tier works)

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Set Up Supabase
1. Create a project in [Supabase](https://supabase.com).
2. Run migrations `001` through `007` sequentially in **Supabase Dashboard → SQL Editor**.
3. Under **Authentication → Providers → Email**, disable email confirmation for smooth local development (registration uses `auth.admin.createUser` with `email_confirm: true`).
4. Copy your Project URL, `anon` key, and `service_role` key from **Settings → API**.

### 3. Configure Environment Variables

Create `server/.env` (see [`server/.env.example`](server/.env.example)):

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
PORT=3001
NODE_ENV=development
# Optional: comma-separated CORS origins (defaults to localhost:5173,3000,3001)
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:3001
# Optional: override path to content/ directory
# CONTENT_DIR=../content
```

Create `app/.env` (see [`app/.env.example`](app/.env.example)):

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SOCKET_URL=http://localhost:3001
VITE_API_URL=http://localhost:3001/api
```

### 4. Run Development Servers

Start the backend (port `3001`) and frontend (port `5173`) in two terminals:

```bash
# Terminal 1 - Backend
pnpm --filter server dev

# Terminal 2 - Frontend
pnpm --filter app dev
```

Open `http://localhost:5173` in your browser.

### 5. Build, Type-Check & Sprite Scripts

```bash
# Type-check frontend and backend
pnpm --filter app exec tsc --noEmit
pnpm --filter server exec tsc --noEmit

# Production builds
pnpm --filter app build
pnpm --filter server build

# Rebuild character sprite sheets from ASSETS-CHARACTERS/
pnpm run build:sprites
```

---

## Deployment

The project is split into two deployable services:

- **Frontend (`app/`) → Vercel:** Configured via [`app/vercel.json`](app/vercel.json) with SPA fallback rewrites (`/*` → `/index.html`). Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SOCKET_URL`, and `VITE_API_URL` in Vercel environment variables.
- **Backend (`server/`) → Railway:** Configured via [`railpack.json`](railpack.json) and [`mise.toml`](mise.toml) (`pnpm --filter server build` → `node server/dist/server/src/index.js`). Set `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, and `ALLOWED_ORIGINS` (including your Vercel domain) in Railway environment variables.

---

## License

ISC — Created by **Muamar Zidan Tri Antoro**

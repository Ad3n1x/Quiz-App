# AI Quiz Studio

QZ can write quiz questions for you. This document covers what was added, how it stays safe, and how to switch it on.

The short version: **the AI writes questions only in Quiz Studio.** The 319 verified questions, the Daily Challenge, QZ Live multiplayer and Blitz remain 100% AI-free and work with no API key, no network, and no account.

---

## 1. What you get

### a) AI quiz generator (Studio → right column)

Give it a topic, a question count, a difficulty and a language. It returns properly formed four-choice questions **with an explanation and a hint for every question**, straight into the existing editor, where you can edit, reorder, duplicate or delete them before publishing.

- Topic examples: `Cell biology revision`, `Nigerian history 1960–1999`, `Forces and motion`, `Python basics`
- Difficulty: `easy` · `standard` · `hard` · `mixed`
- Languages: English, English (Nigerian exam style — WAEC/JAMB/NECO phrasing), French, Yorùbá, Hausa, Igbo, Nigerian Pidgin
- Optional audience/syllabus hint: `JAMB`, `SS3`, `beginner`
- Already-written questions are sent as an `avoid` list so the AI does not repeat them.

### b) "Explain simpler" in Answer Review

Every question in the review screen after a quiz gets an **✨ Explain simpler** button. It cycles through three registers:

1. **✨ Explain simpler** — plain language for a curious 10-year-old
2. **🎓 Exam wording** — exam-board phrasing with the key term named
3. **🔬 Go deeper** — the mechanism plus a memorable detail

The result is cached nowhere and stored nowhere: it is a just-in-time explanation, replacing nothing.

### c) Per-question explanation writer in Studio

The ✨ button on each Studio question card rewrites that question's explanation field using the same three registers.

---

## 2. How it stays trustworthy

LLMs get multiple-choice questions wrong in a very specific way: they write a good question and four good options, then point at the wrong one. QZ does not let a model choose an answer index at all.

| Risk | Mitigation |
| --- | --- |
| Model marks the wrong option as correct | The model must return the **answer text**; the server computes the index itself (`normaliseQuestion`). An explicit index is only used when no text matches. |
| Duplicate or missing options | Options are trimmed, emptied entries dropped, case-insensitive duplicates removed. Anything that is not exactly four distinct options is **rejected**, not patched. |
| Hallucinated question in a verified bank | AI output only ever lands in a **draft the human edits and publishes**. The verified subject banks and Daily Challenge are never touched by AI. |
| Markdown / prose around the JSON | Fenced blocks, chatty preambles and trailing commas are all parsed (`extractJson`). |
| Repeated questions | Duplicate prompts inside one reply are dropped; existing questions are passed as `avoid`. |
| Prompt injection through the topic field | Topic is whitespace-collapsed, newline-stripped, length-capped and placed on one labelled line of the prompt. |
| Key leakage | Keys are server-only. Every error string passes through `redactSecrets()` before it reaches a browser, and provider errors are never returned verbatim. |
| Runaway cost / abuse | Per-IP hourly limit (default 25), 32 KB body cap, question count clamped to 3–15, `max_tokens` derived from the requested count. |
| Endpoint down / offline | The client fails with a human sentence, not an exception, and points at the existing free web importer. Nothing else in Studio is affected. |

One honest limitation: **validation checks structure, not truth.** A well-formed but factually wrong question can still get through. That is why AI questions land in an editor with a Publish button in front of them, and why the Daily Challenge still comes from Wikipedia / NASA / Open Trivia DB rather than a model.

---

## 3. Switching it on

The endpoint is `api/quiz-ai.mjs` (a Vercel Node function) backed by `lib/ai-quiz-core.mjs`. No dependencies, no build step.

Set **one** of these in your host's environment variables and redeploy:

| Provider | Variable | Default model | Notes |
| --- | --- | --- | --- |
| Google Gemini | `GEMINI_API_KEY` | `gemini-2.5-flash` | Free tier available; this is what QZ defaults to |
| OpenAI | `OPENAI_API_KEY` | `gpt-4o-mini` | Cheapest sensible option |
| Anthropic | `ANTHROPIC_API_KEY` | `claude-3-5-haiku-latest` | |
| Groq | `GROQ_API_KEY` | `llama-3.3-70b-versatile` | Very fast |
| OpenRouter | `OPENROUTER_API_KEY` | `google/gemini-2.0-flash-001` | One key, any model |
| Anything OpenAI-compatible | `QZ_AI_API_KEY` + `QZ_AI_BASE_URL` | `QZ_AI_MODEL` (required) | Self-hosted models welcome |

Optional extras:

| Variable | Default | Purpose |
| --- | --- | --- |
| `QZ_AI_PROVIDER` | auto-detect | Force `gemini` / `openai` / `anthropic` / `groq` / `openrouter` / `custom` |
| `QZ_AI_MODEL` | provider default | Override the model name |
| `QZ_AI_RATE_LIMIT` | `25` | Requests per IP per hour |
| `QZ_AI_ALLOWED_ORIGINS` | none | Comma-separated origins allowed to call the endpoint cross-site (`*` allows all) |
| `QZ_AI_MOCK` | off | `1` forces demo mode (no provider calls) |

Provider detection order is Gemini → OpenAI → Anthropic → Groq → OpenRouter → custom.

### Deploying on Vercel

The repository root is already a Vercel static project, so `api/quiz-ai.mjs` is picked up automatically as `/api/quiz-ai`. Add the key under **Project → Settings → Environment Variables**, redeploy, then open **Quiz Studio** — the status line under the generator reads `✓ Live AI · gemini · gemini-2.5-flash`.

No key configured? The status line reads *"AI endpoint unavailable here"* and the free Wikipedia/NASA/Open Trivia importer right below keeps working.

### Demo mode

Demo mode exists so the feature can be reviewed, and previewed, with **zero credentials**. It serves a small set of real, verifiable trivia (preferring questions that match the topic) and is labelled `DEMO` in the UI and in generated titles. It never calls a provider.

```bash
# no key needed — starts in demo mode automatically
node scripts/ai-dev-server.mjs

# real generation
GEMINI_API_KEY=... node scripts/ai-dev-server.mjs

# fail loudly instead of falling back to demo
node scripts/ai-dev-server.mjs --no-mock
```

The dev server serves the static site **and** mounts `api/quiz-ai.mjs` at `/api/quiz-ai`, so `http://localhost:3000/customquiz.html` behaves exactly like production.

---

## 4. API

### `GET /api/quiz-ai`

Capability probe. No secrets.

```json
{ "ok": true, "configured": true, "mode": "live", "provider": "gemini",
  "model": "gemini-2.5-flash", "limits": { "minCount": 3, "maxCount": 15, "perHourPerIp": 25 } }
```

`mode` is `live`, `demo` or `offline`.

### `POST /api/quiz-ai` — generate

```json
{ "action": "generate", "topic": "Cell biology", "count": 8,
  "difficulty": "standard", "language": "en", "audience": "SS2", "avoid": ["..."] }
```

```json
{ "ok": true, "title": "Cell Biology Essentials",
  "questions": [{ "q": "...", "a": ["...", "...", "...", "..."], "correct": 2, "why": "...", "hint": "..." }],
  "dropped": [{ "reason": "answer-not-among-options", "prompt": "..." }],
  "provider": "gemini", "model": "gemini-2.5-flash", "demo": false }
```

`dropped` is deliberately returned: it is how you can tell the model struggled instead of silently shipping fewer questions.

### `POST /api/quiz-ai` — explain

```json
{ "action": "explain", "level": "eli5", "question": "...", "options": ["...","...","...","..."],
  "correctIndex": 0, "why": "...", "language": "en" }
```

```json
{ "ok": true, "level": "eli5", "explanation": "Think of it like the cell's power plant…", "demo": false }
```

Errors are stable and client-safe:

```json
{ "ok": false, "error": { "code": "not_configured", "message": "…", "hint": "…" } }
```

Codes: `missing_topic`, `missing_question`, `not_configured`, `rate_limited`, `provider_error`, `bad_json`, `no_valid_questions`, `body_too_large`, `bad_request`, `server_error`.

---

## 5. Client API (`js/qz-ai.js`)

```js
await QZAI.status();                       // { configured, mode, provider, model }
await QZAI.generate({ topic, count, difficulty, language, audience, avoid });
await QZAI.explain({ question, options, correctIndex, why, level });
QZAI.avoidFrom(questions);                 // prompts already on screen
```

Every call resolves to `{ ok: true, ... }` or `{ ok: false, error: { code, message } }` — it never throws, never blocks the UI, and times out gracefully.

Point it at a different host (e.g. the endpoint lives on Render while the site is static) with either:

```html
<meta name="qz-ai-endpoint" content="https://your-api.example.com/api/quiz-ai">
```

or `window.QZ_AI_ENDPOINT = 'https://…'` before `js/qz-ai.js` loads.

---

## 6. Cost

Roughly, per generated question: **less than half a US cent** on a small model (Gemini Flash / GPT-4o-mini class), for a typical 4-option question with explanation and hint. A 10-question pack is in the region of **$0.002–0.01**. Explanations are far cheaper — a few hundred output tokens.

Combined with the 25/hour/IP limit, a single deployment cannot run away with your bill: worst case is bounded by that limit, not by traffic.

---

## 7. Tests

```bash
node scripts/test-ai-quiz-core.mjs   # 47 assertions, no network, no keys
```

Covers JSON repair (fences, prose, trailing commas), answer-text-to-index resolution, rejecting 3-option and duplicate-option questions, prompt-injection flattening, provider resolution, one-retry-then-fail behaviour, key redaction in error paths, rate limiting and demo-mode determinism. CI runs it on every push.

---

## 8. Deliberately not built

- **No AI answering during a quiz.** It would be a cheat button and would break QZ Live's anti-cheat and Blitz fairness.
- **No AI in the Daily Challenge.** Daily is a deterministic, shared, competitive pack; one hallucinated question breaks leaderboard trust for everyone that day.
- **No verified-bank rewrite.** The 319 curated questions stay human-controlled.
- **No browser-side provider calls.** Keys would leak and offline-first would break.

Next candidates, in order: adaptive drills driven by the Mistakes Book, and an AI "explain why I got it wrong" pass over a whole finished quiz.

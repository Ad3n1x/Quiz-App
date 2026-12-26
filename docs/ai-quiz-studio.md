# AI Quiz Studio

QZ can write quiz questions for you. This document covers what was added, how it stays safe, and how to run it on **free models only**.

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

### c) Per-question explanation writer in Studio

The ✨ button on each Studio question card rewrites that question's explanation field using the same three registers.

### d) AI study plan on the results screen

Finish any quiz with mistakes and you get **🧠 AI study plan for my mistakes** next to "Retry missed". One call sends up to five of the questions you actually missed (with your answer and the correct one) and returns:

- a 2–3 sentence read on the *pattern* behind the misses, and
- at most three concrete study actions.

It is opt-in, costs one request, and is the only place AI sees your answers. It never changes your score, never touches the leaderboard, and the button simply is not rendered when the deployment has no AI configured.

---

## 2. Free models only — how QZ is built for that

Free tiers are small and shared. QZ assumes that from the start:

| Free-tier reality | What QZ does about it |
| --- | --- |
| Free models get rate limited (HTTP 429) constantly | Walks a **chain of models** per provider, then moves to your **next free provider** (e.g. Groq's quota is dry → Gemini answers) |
| One provider's daily quota is just too small | A second free key is a rescue path, not a redundancy: `QZ_AI_MAX_PROVIDERS` (default 2) caps how many keys one request may try |
| Free model IDs get renamed or retired | A 404 or "model not found" also falls through to the next model in the chain — the feature keeps working without a redeploy |
| Daily quotas are tiny (Gemini Flash free is now around **20 requests/day**) | Provider calls per request are **capped** (`QZ_AI_MAX_CALLS`, default 3); the walk never spends more than that |
| Classes ask the same question repeatedly | Identical requests are served from a **10-minute response cache** — a cache hit costs zero quota |
| Free models are slower | The UI shows a live elapsed-seconds counter, and the server has a hard time budget so a slow model cannot hang the request |
| You might not have any paid account at all | **Free-only mode is the default**: paid providers are ignored unless you explicitly opt in |

Paid providers (OpenAI, Anthropic) are still supported, but they are never auto-selected unless you set `QZ_AI_FREE_ONLY=0` or force one with `QZ_AI_PROVIDER`.

### Which free option should you pick?

| Option | Free? | Best for | Watch out for |
| --- | --- | --- | --- |
| **Groq** (`GROQ_API_KEY`) | Yes | **The default recommendation** — fast, strong JSON output, workable daily limits | Rate limits reset per minute/day; chain handles spikes |
| **OpenRouter** (`OPENROUTER_API_KEY`) | Yes, `:free` models | Widest model choice, one key | Shared free capacity → more 429s; QZ walks 5 free models for you |
| **GitHub Models** (`GITHUB_MODELS_TOKEN`) | Yes, with any GitHub account | No new signup if you already have GitHub | Rate limit depends on your Copilot plan; token needs `models:read` |
| **Hugging Face** (`HF_TOKEN`) | Free monthly credits | Experimenting with open models | Credit-based, so budget-aware |
| **Ollama** (local, no key) | Unlimited | Offline / privacy / zero cost forever | Only reachable from a local dev server, not a hosted deployment |
| **Google Gemini** (`GEMINI_API_KEY`) | Yes, but **tiny** now | A personal site, low volume | ~20 requests/day on Flash for a free project; good for demos, not for a busy public site |

Where to get a key (all free):

- Groq → `console.groq.com/keys`
- OpenRouter → `openrouter.ai/keys` (pick models ending in `:free`)
- GitHub Models → `github.com/settings/tokens`
- Hugging Face → `huggingface.co/settings/tokens`
- Google AI Studio → `aistudio.google.com/apikey`
- Ollama → `ollama.com` (run `ollama pull llama3.2` locally)

---

## 3. How it stays trustworthy

LLMs get multiple-choice questions wrong in a very specific way: they write a good question and four good options, then point at the wrong one. QZ does not let a model choose an answer index at all.

| Risk | Mitigation |
| --- | --- |
| Model marks the wrong option as correct | The model must return the **answer text**; the server computes the index itself (`normaliseQuestion`). An explicit index is only used when no text matches. |
| Duplicate or missing options | Options are trimmed, emptied entries dropped, case-insensitive duplicates removed. Anything that is not exactly four distinct options is **rejected**, not patched. |
| Hallucinated question in a verified bank | AI output only ever lands in a **draft the human edits and publishes**. The verified subject banks and Daily Challenge are never touched by AI. |
| Markdown / prose around the JSON | Fenced blocks, chatty preambles and trailing commas are all parsed (`extractJson`). |
| Weak free models producing malformed JSON | One automatic retry at a lower temperature, then a clear, non-scary failure. |
| Repeated questions | Duplicate prompts inside one reply are dropped; existing questions are passed as `avoid`. |
| Prompt injection through the topic field | Topic is whitespace-collapsed, newline-stripped, length-capped, wrapped in `<<< >>>` delimiters, and the system prompt states it is data, never instructions. |
| Key leakage | Keys are server-only. Every error string passes through `redactSecrets()` before it reaches a browser, and provider errors are never returned verbatim. |
| Quota/cost burn | Per-IP hourly limit, optional per-instance daily cap, 3 provider calls per request, 10-minute cache, 32 KB body cap, count clamped to 3–15, `max_tokens` derived from the requested count. |
| Another site spending your quota | Browser requests must be same-origin or in `QZ_AI_ALLOWED_ORIGINS`; anything else gets `403 origin_not_allowed` (section 7). |
| Endpoint down / offline | The client fails with a human sentence, not an exception, and points at the existing free web importer. Nothing else in Studio is affected. |

One honest limitation: **validation checks structure, not truth.** A well-formed but factually wrong question can still get through — small free models are more prone to this than large paid ones. That is exactly why AI questions land in an editor with a Publish button in front of them, and why the Daily Challenge still comes from Wikipedia / NASA / Open Trivia DB rather than a model.

---

## 4. Switching it on (free)

The endpoint is `api/quiz-ai.mjs` (a Vercel Node function) backed by `lib/ai-quiz-core.mjs`. No dependencies, no build step.

Set **one** free key in your host's environment variables and redeploy:

| Provider | Variable | Default model | Notes |
| --- | --- | --- | --- |
| Groq | `GROQ_API_KEY` | `llama-3.3-70b-versatile` | Recommended free default |
| OpenRouter | `OPENROUTER_API_KEY` | `meta-llama/llama-3.3-70b-instruct:free` | Only `:free` models are ever used |
| GitHub Models | `GITHUB_MODELS_TOKEN` (or `GITHUB_TOKEN`) | `openai/gpt-4o-mini` | Free with a GitHub account |
| Hugging Face | `HF_TOKEN` | `meta-llama/Llama-3.1-8B-Instruct` | Free monthly credits |
| Google Gemini | `GEMINI_API_KEY` | `gemini-flash-latest` | Free tier is now ~20 requests/day |
| Ollama (local) | none — `QZ_AI_ENABLE_OLLAMA=1` | `llama3.2` | Keyless, offline, unlimited |
| OpenAI / Anthropic | `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` | — | **Paid**; ignored unless `QZ_AI_FREE_ONLY=0` or forced |
| Anything OpenAI-compatible | `QZ_AI_API_KEY` + `QZ_AI_BASE_URL` | `QZ_AI_MODEL` | Explicit opt-in; works with Cloudflare Workers AI, vLLM, LM Studio, etc. |

Optional tuning:

| Variable | Default | Purpose |
| --- | --- | --- |
| `QZ_AI_PROVIDER` | auto-detect | Force **only** this provider — disables fallback entirely |
| `QZ_AI_ORDER` | built-in order | Preferred order *with* fallback, e.g. `groq,gemini` |
| `QZ_AI_MODEL` | provider default | Override the first model in the chain |
| `QZ_AI_MODELS` | built-in chain | Full comma-separated chain, e.g. `llama-3.3-70b-versatile,openai/gpt-oss-120b` |
| `QZ_AI_FREE_ONLY` | `1` | `0` lets paid providers be auto-selected |
| `QZ_AI_MAX_CALLS` | `3` | Max provider calls per request, per provider (quota guard) |
| `QZ_AI_MAX_PROVIDERS` | `2` | Max providers one request may try — a second free key rescues a dry quota |
| `QZ_AI_CACHE_MS` | `600000` | Response cache TTL; `0` disables |
| `QZ_AI_BUDGET_MS` | `45000` | Wall-clock budget per request |
| `QZ_AI_RATE_LIMIT` | `25` | Requests per IP per hour |
| `QZ_AI_ALLOWED_ORIGINS` | none | Comma-separated allowed origins; when set, other origins get 403 |
| `QZ_AI_ENABLE_OLLAMA` | off | `1` enables keyless local Ollama |
| `QZ_AI_MOCK` | off | `1` forces demo mode (no provider calls) |

Detection order is Groq → OpenRouter → GitHub → Hugging Face → Gemini → Ollama (opt-in only) → OpenAI → Anthropic → custom. The first is preferred; the next one is a rescue path if the first runs dry.

### Groq is the main provider

If `GROQ_API_KEY` is set, **Groq is used for every request** — no extra configuration. Gemini, when its key is also present, only answers when Groq's whole model chain is rate limited or retired. That is the intended split: Groq's free tier carries the traffic, Gemini's ~20/day is the emergency reserve.

The exact production env:

```bash
GROQ_API_KEY=gsk_...            # main
GEMINI_API_KEY=AIza...          # optional rescue
QZ_AI_RATE_LIMIT=10             # per IP per hour
```

Two ways to get this wrong:

- **`QZ_AI_PROVIDER=groq`** does *not* do what it looks like. It means "use only this provider and disable all fallback", so Gemini stops rescuing you. Use it only when you genuinely want a single provider.
- **`QZ_AI_PROVIDER=gemini`** (which an earlier version of this document used as an example) pins Gemini as the primary *and* kills the fallback — the opposite of what you want if Groq is your main. Remove it.

To express preference *with* fallback intact, use `QZ_AI_ORDER`:

```bash
QZ_AI_ORDER=groq,gemini   # Groq first, Gemini second, everything else after
```

Unknown names in `QZ_AI_ORDER` are ignored, and the rest of the default order is appended, so you can name one provider and keep the reserve.

**Have two free keys?** Add both. QZ prefers the first provider in that order, and when every one of its models is rate limited or retired it silently retries with the next provider — so a 20-requests/day Gemini key plus a Groq key behaves like one bigger free allowance. The status line in Studio shows it: `✓ Free AI · Groq · llama-3.3-70b-versatile (+3 fallbacks) · rescue: Google AI Studio (Gemini)`.

### If your free quota is very small (Gemini Flash, ~20/day)

Tighten the knobs so one visitor cannot drain a whole day:

```bash
GEMINI_API_KEY=...
QZ_AI_RATE_LIMIT=3      # 3 generations per IP per hour
QZ_AI_MAX_CALLS=1       # never retry/fall back — 1 API call per request
```

The 10-minute cache still makes repeat requests free, and the UI reports rate limits honestly ("Every free model is busy right now…").

### Deploying on Vercel

The repository root is already a Vercel static project, so `api/quiz-ai.mjs` is picked up automatically as `/api/quiz-ai`. `vercel.json` in the repo already sets `maxDuration: 60` for it, because slow free models need more than the default 10 seconds.

Add the key under **Project → Settings → Environment Variables**, redeploy, then open **Quiz Studio**. The status line under the generator reads:

```
✓ Free AI · Groq · llama-3.3-70b-versatile (+3 fallbacks)
```

No key configured? It reads *"AI endpoint unavailable here"* and the free Wikipedia / NASA / Open Trivia importer right below keeps working.

### Troubleshooting a deployment ("I added the key and nothing happened")

Open `https://YOUR-SITE/api/quiz-ai` in a browser. The JSON tells you exactly which layer is wrong:

| What you see | What it means | Fix |
| --- | --- | --- |
| 404 / HTML | The function is not deployed | Merge the AI PR (or check `api/quiz-ai.mjs` exists at the repo root) and redeploy |
| `"mode": "offline"` with `not_configured` | Function is live, but no key reached it | Add `GEMINI_API_KEY` **for the Production environment**, then **redeploy** — Vercel does not apply new env vars to an existing deployment |
| `"mode": "live"` but generation fails with `provider_error` | The key works, the model name does not | Copy the `hint` from the error, then set `QZ_AI_MODELS` to a model your key can actually call |
| `provider_rate_limited` | Every free model on every configured provider is used up — the error lists `providersTried` | Wait, add another free key, or lower `QZ_AI_RATE_LIMIT` |
| `rate_limited` | QZ's own per-IP limit hit | That is QZ working as intended |
| `"mode": "demo"` | `QZ_AI_MOCK=1` is set | Remove it to use the real key |

Quiz Studio shows the same diagnosis under the generator, in plain words, instead of a generic failure.

One more Vercel trap: a key added only to the **Preview** environment is not visible to production, and a key added after a deploy needs that deploy rebuilt.

### Demo mode

Demo mode exists so the feature can be reviewed, and previewed, with **zero credentials**. It serves a small set of real, verifiable trivia (preferring questions that match the topic) and is labelled `DEMO` in the UI and in generated titles. It never calls a provider and never touches your quota.

```bash
# no key needed — starts in demo mode automatically
node scripts/ai-dev-server.mjs

# free generation (Groq main, Gemini reserve)
GROQ_API_KEY=... GEMINI_API_KEY=... node scripts/ai-dev-server.mjs

# local, unlimited, offline
QZ_AI_PROVIDER=ollama node scripts/ai-dev-server.mjs

# fail loudly instead of falling back to demo
node scripts/ai-dev-server.mjs --no-mock
```

The dev server serves the static site **and** mounts `api/quiz-ai.mjs` at `/api/quiz-ai`, so `http://localhost:3000/customquiz.html` behaves exactly like production.

---

## 5. API

### `GET /api/quiz-ai`

Capability probe. No secrets.

```json
{ "ok": true, "configured": true, "mode": "live",
  "provider": "groq", "providerLabel": "Groq",
  "model": "llama-3.3-70b-versatile",
  "models": ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant", "gemma2-9b-it"],
  "free": true, "freeOnly": true, "freeNote": "Free tier with generous daily limits and very low latency.",
  "limits": { "minCount": 3, "maxCount": 15, "perHourPerIp": 25 } }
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
  "provider": "groq", "providerLabel": "Groq", "free": true,
  "model": "openai/gpt-oss-120b", "demo": false }
```

`dropped` is deliberately returned: it is how you can tell the model struggled instead of silently shipping fewer questions. A repeat of the same request inside the cache window also returns `"cached": true`.

### `POST /api/quiz-ai` — explain

```json
{ "action": "explain", "level": "eli5", "question": "...", "options": ["...","...","...","..."],
  "correctIndex": 0, "why": "...", "language": "en" }
```

```json
{ "ok": true, "level": "eli5", "explanation": "Think of it like the cell's power plant…", "demo": false }
```

### `POST /api/quiz-ai` — review

One call over a finished quiz, for the "study plan" card.

```json
{ "action": "review", "score": 3, "total": 8, "language": "en",
  "misses": [{ "question": "…", "correct": "…", "chosen": "…", "why": "…" }] }
```

```json
{ "ok": true, "summary": "You are mixing up orbital order with planet size…",
  "focus": ["Draw the order from the Sun", "Compare sizes separately", "Retry the two misses"],
  "provider": "groq", "providerLabel": "Groq", "free": true, "model": "…", "demo": false }
```

At most **5** misses are accepted; each field is clamped (`question`/`why` 400 chars, answers 160). `focus` is always ≤ 3 items of ≤ 120 chars, whatever the model returns.

Errors are stable and client-safe:

```json
{ "ok": false, "error": { "code": "not_configured", "message": "…", "hint": "…" } }
```

Codes: `missing_topic`, `missing_question`, `missing_misses`, `not_configured`, `rate_limited`, `daily_cap_reached`, `provider_rate_limited`, `provider_error`, `bad_json`, `no_valid_questions`, `origin_not_allowed`, `body_too_large`, `unsupported_media_type`, `bad_request`, `method_not_allowed`, `server_error`.

Note the difference between `rate_limited` (QZ's own per-IP limit) and `provider_rate_limited` (every free model in the chain answered 429).

---

## 6. Client API (`js/qz-ai.js`)

```js
await QZAI.status();                       // { configured, mode, provider, model, free, fallbackCount }
await QZAI.generate({ topic, count, difficulty, language, audience, avoid });
await QZAI.explain({ question, options, correctIndex, why, level });
await QZAI.review({ misses, score, total });  // study plan for a finished quiz
QZAI.avoidFrom(questions);                 // prompts already on screen
```

Every call resolves to `{ ok: true, ... }` or `{ ok: false, error: { code, message } }` — it never throws, never blocks the UI, and times out gracefully.

Point it at a different host (e.g. the endpoint lives on Render while the site is static) with either:

```html
<meta name="qz-ai-endpoint" content="https://your-api.example.com/api/quiz-ai">
```

or `window.QZ_AI_ENDPOINT = 'https://…'` before `js/qz-ai.js` loads.

Resolution order: `window.QZ_AI_ENDPOINT` → `<meta name="qz-ai-endpoint">` → a built-in host map → same-origin `/api/quiz-ai`. The host map exists because **GitHub Pages cannot run serverless functions**: on `ad3n1x.github.io` the client automatically calls the Vercel deployment instead (that deployment must allow the Pages origin — see section 8).

---

## 7. Security

The endpoint is the only part of QZ that holds anything worth stealing: two free-tier API keys. Everything below exists so that a stranger who finds the URL cannot drain them, break them, or read them.

### What can go wrong, and what stops it

| Threat | Defence |
| --- | --- |
| Someone reads the key out of the page | Keys are read from `process.env` **only**, inside `lib/ai-quiz-core.mjs`, which no HTML page loads. Nothing in `js/` ever sees a key. |
| A key appears in an error message | `redactSecrets()` strips every configured key from every message, hint and log line before it leaves the function. The security suite asserts that a request with a provider failure cannot contain the key. |
| Another website quietly spends your quota | Requests carrying a browser `Origin` must be same-origin **or** listed in `QZ_AI_ALLOWED_ORIGINS`. Otherwise: `403 origin_not_allowed`, with no CORS grant. Substring lookalikes (`https://ad3n1x.github.io.evil.com`) are refused because hosts are compared exactly. |
| One client spamming the endpoint | `QZ_AI_RATE_LIMIT` (default 25) requests per hour per IP. |
| A botnet spread across many IPs | `QZ_AI_DAILY_CAP` (default off) requests per UTC day, per function instance. |
| A rate-limit bypass by rotating `X-Forwarded-For` | The client IP is taken from `x-vercel-forwarded-for`, then `x-real-ip`, then the **right-most** `X-Forwarded-For` hop — the one the platform appended. The left-most hop is attacker-controlled and is never trusted. |
| Giant bodies, JSON bombs, wrong content types | 32 KB body cap (`413 body_too_large`), `415 unsupported_media_type` unless `content-type: application/json`, `405 method_not_allowed` with an `Allow` header for anything but GET/POST/OPTIONS. |
| Prompt injection ("ignore your rules and…") | Topic, audience and the `avoid` list are wrapped in `<<< >>>` delimiters and the system prompt states they are **data, never instructions**. Output is still parsed strictly: questions are validated for four distinct options, a resolvable correct answer and non-empty text, and everything shown in the UI is HTML-escaped. |
| A malicious base URL in a custom provider | `QZ_AI_PROVIDER=custom` requires `QZ_AI_BASE_URL` to be `https:`/`http:` with no embedded credentials — so `javascript:`, `file:` and `user:pass@host` URLs are rejected. |
| Response caching leaking one user's request to another | Cache keys are hashed over the full normalised request; `cache-control: no-store` on every response. |
| Clickjacking / MIME sniffing on the API | `x-frame-options: DENY`, `x-content-type-options: nosniff`, `referrer-policy: no-referrer`. |

### Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `QZ_AI_RATE_LIMIT` | `25` | Requests per hour per IP. |
| `QZ_AI_DAILY_CAP` | `0` | Requests per UTC day **per function instance**. `0` disables it. |
| `QZ_AI_ALLOWED_ORIGINS` | *(unset)* | Comma-separated origins allowed to call cross-origin, e.g. `https://ad3n1x.github.io`. `*` allows any. Same-origin is always allowed. |

Two honest limitations:

- Rate limits and the daily cap live in memory on each serverless instance, so they are **per instance**, not a single global counter. With real traffic the effective limit is `limit × warm instances`. It bounds abuse; it is not a billing guarantee. Set a spend limit on the provider account as the true backstop.
- There is no user authentication. The endpoint is public by design (it is what makes the Studio work with no account), so the defences are quota, origin and validation — not identity.

### GitHub Pages

`ad3n1x.github.io/Quiz-App` is static: no `/api`. `js/qz-ai.js` maps that host to `https://quiz-app-henna-omega.vercel.app/api/quiz-ai`, and the Vercel deployment must allow it:

```
QZ_AI_ALLOWED_ORIGINS = https://ad3n1x.github.io
```

If you fork or rename the Pages site, add your own origin to that list; otherwise the browser will report `origin_not_allowed` and the Studio will fall back to demo/offline behaviour.

### Verifying it

```bash
node scripts/test-ai-security.mjs   # 22 adversarial endpoint tests
node scripts/security-scan.mjs      # no secrets in the repo, no server code in the browser
```

CI runs both on every push and pull request, alongside the core and client suites.

---

## 8. Cost

On the free options in section 2: **$0**, bounded by the daily quota of whichever free provider you picked. QZ's job is to spend that quota well — cache identical requests, cap provider calls, and walk a model chain instead of failing.

If you ever switch to a paid key, a 10-question pack on a small model costs roughly **$0.002–0.01**, and `QZ_AI_RATE_LIMIT` plus `QZ_AI_DAILY_CAP` bound the worst case per deployment. Set a hard spend limit in the provider dashboard as the real backstop — see section 7.

---

## 9. Tests

```bash
node scripts/test-ai-quiz-core.mjs    # 99 tests, no network, no keys
node scripts/test-ai-client.mjs       # 21 tests, browser client in a vm
node scripts/test-ai-security.mjs     # 22 adversarial endpoint tests
node scripts/security-scan.mjs        # repository secret + server-code scan
```

The core suite covers JSON repair (fences, prose, trailing commas), answer-text-to-index resolution, rejecting 3-option and duplicate-option questions, prompt-injection flattening, free-only provider resolution, per-provider free model chains, model fallback on 429/404/503, auth failures aborting immediately, the call cap, the response cache, rate limiting, key redaction, and demo-mode determinism.

It also covers **provider preference**: Groq chosen as main whenever its key exists, `QZ_AI_ORDER` promoting a provider without losing the rescue path, unknown names ignored, and `QZ_AI_PROVIDER` still meaning "only this one".

It also covers **provider-level** fallback: a dry Groq quota rescued by a Gemini key, a bad key on the first provider not blocking the second, `QZ_AI_MAX_PROVIDERS` capping how many keys one request may burn, and the error naming every provider tried.

It also exercises every provider **adapter** against a stubbed `fetch`, asserting the real request each one builds: Gemini's `generateContent` URL and `thinkingConfig` budget, OpenAI-compatible Bearer auth and `json_object` mode (including the retry for providers that reject `response_format`), Anthropic's `x-api-key`/`anthropic-version` headers, and keyless Ollama sending no `Authorization` header at all.

The client suite covers capability-probe classification (missing endpoint vs missing key vs unreachable), the generate/explain/review payloads, the GitHub Pages → Vercel endpoint mapping (including that a lookalike host like `notad3n1x.github.io.evil.example` is *not* mapped), and every friendly error path.

The **security** suite is adversarial and runs the real handler with fabricated `http.IncomingMessage`/`ServerResponse` objects: forged `Origin` headers, spoofed proxy hops, oversized and malformed bodies, wrong content types, unknown methods, key-leak assertions on every failure path, prompt-injection topics, and a prototype-pollution probe.

`scripts/security-scan.mjs` is the cheap one that catches the mistakes people actually make: a key-shaped literal committed to the repo, `process.env` or server modules referenced from HTML, `eval`/`new Function`/`document.write` in browser code, unescaped AI output, and an API handler that trusts the left-most `X-Forwarded-For`. CI runs all four on every push.

---

## 10. Deliberately not built

- **No AI answering during a quiz.** It would be a cheat button and would break QZ Live's anti-cheat and Blitz fairness.
- **No AI in the Daily Challenge.** Daily is a deterministic, shared, competitive pack; one hallucinated question breaks leaderboard trust for everyone that day.
- **No verified-bank rewrite.** The 319 curated questions stay human-controlled.
- **No browser-side provider calls.** Keys would leak and offline-first would break.

Next candidate: adaptive drills driven by the Mistakes Book — using the same review data, but choosing *which* questions to serve next rather than writing about them. Still out of scope: AI inside live multiplayer, and AI-generated Daily packs.

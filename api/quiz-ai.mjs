/**
 * POST /api/quiz-ai — QZ serverless AI endpoint (Vercel Node runtime).
 *
 * GET  → capability probe (no secrets leaked)
 * POST → { action: 'generate' | 'explain', ... }
 *
 * Keys live only in server env vars. Nothing here is importable by the browser.
 */
import {
  generateQuiz,
  explainAnswer,
  reviewMistakes,
  resolveProvider,
  isMockMode,
  describeAiSetup,
  createRateLimiter,
  clientIp,
  redactSecrets,
  MAX_COUNT,
  MIN_COUNT
} from '../lib/ai-quiz-core.mjs';

const MAX_BODY_BYTES = 32 * 1024;
const limiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: Number(process.env.QZ_AI_RATE_LIMIT) || 25,
  // Optional global cap per instance per UTC day: free tiers are small, and this
  // stops a distributed (many-IP) abuse wave from draining them.
  dailyMax: Number(process.env.QZ_AI_DAILY_CAP) || 0
});

function allowedOrigins() {
  return String(process.env.QZ_AI_ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function sameHost(origin, host) {
  if (!origin || !host) return false;
  try {
    return new URL(origin).host.toLowerCase() === String(host).split(',')[0].trim().toLowerCase();
  } catch (e) {
    return false;
  }
}

/**
 * Who may call this endpoint?
 *  - same-origin (the QZ site itself) — always
 *  - an origin listed in QZ_AI_ALLOWED_ORIGINS (e.g. the GitHub Pages build)
 *  - anything, if the list contains "*"
 * Anything else with a browser Origin header is refused, so other websites
 * cannot quietly spend your free-tier quota.
 */
function originAllowed(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // non-browser caller: still rate limited
  const list = allowedOrigins();
  if (list.includes('*') || list.includes(origin)) return true;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return sameHost(origin, host);
}

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return;
  if (originAllowed(req)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    res.setHeader('Access-Control-Max-Age', '600');
  }
}

function applySecurityHeaders(res) {
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'no-referrer');
  res.setHeader('x-frame-options', 'DENY');
}

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    if (req.body.length > MAX_BODY_BYTES) throw new Error('body-too-large');
    return JSON.parse(req.body || '{}');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error('body-too-large');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

export default async function handler(req, res) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  // Optional hard lock: when QZ_AI_ALLOWED_ORIGINS is set, only those origins may
  // spend your quota. Left unset, browsers are still blocked cross-site by CORS,
  // and every caller is rate limited per IP.
  applySecurityHeaders(res);
  if (!originAllowed(req)) {
    send(res, 403, {
      ok: false,
      error: {
        code: 'origin_not_allowed',
        message: 'This origin is not allowed to use the QZ AI endpoint.',
        hint: 'Add the origin to QZ_AI_ALLOWED_ORIGINS on the deployment if it is genuinely yours.'
      }
    });
    return;
  }

  const provider = resolveProvider(process.env);
  const mock = isMockMode(process.env);

  if (req.method === 'GET') {
    const setup = describeAiSetup(process.env);
    send(res, 200, {
      ok: true,
      ...setup,
      limits: { minCount: MIN_COUNT, maxCount: MAX_COUNT, perHourPerIp: Number(process.env.QZ_AI_RATE_LIMIT) || 25 }
    });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('allow', 'GET,POST,OPTIONS');
    send(res, 405, { ok: false, error: { code: 'method_not_allowed', message: 'Use POST.' } });
    return;
  }

  if (!provider && !mock) {
    send(res, 503, {
      ok: false,
      error: {
        code: 'not_configured',
        message: 'AI generation is not configured on this deployment yet.',
        hint: 'Add GEMINI_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY in your hosting dashboard, then redeploy. QZ keeps working without it.'
      }
    });
    return;
  }

  const rate = limiter.check(clientIp(req));
  if (!rate.allowed) {
    res.setHeader('retry-after', String(rate.retryAfterSec));
    const daily = rate.reason === 'daily_cap';
    send(res, 429, {
      ok: false,
      error: {
        code: daily ? 'daily_cap_reached' : 'rate_limited',
        message: daily
          ? 'QZ has hit its AI quota for today. Everything else still works — try again after midnight UTC.'
          : 'That is a lot of AI quizzes in one hour. Try again in ' + Math.ceil(rate.retryAfterSec / 60) + ' minute(s).',
        retryAfterSec: rate.retryAfterSec
      }
    });
    return;
  }

  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (contentType && !contentType.includes('application/json')) {
    send(res, 415, { ok: false, error: { code: 'unsupported_media_type', message: 'Send JSON with content-type: application/json.' } });
    return;
  }

  let body;
  try {
    body = await readBody(req);
  } catch (error) {
    const tooLarge = String(error.message) === 'body-too-large';
    send(res, tooLarge ? 413 : 400, {
      ok: false,
      error: {
        code: tooLarge ? 'body_too_large' : 'bad_request',
        message: tooLarge ? 'Request body too large.' : 'Request body was not valid JSON.'
      }
    });
    return;
  }

  const action = String(body.action || 'generate').toLowerCase();

  try {
    if (action === 'explain') {
      // Deliberately NOT passing `provider`: that pins one provider and would
      // disable cross-provider fallback. The core resolves the chain itself.
      const result = await explainAnswer(body, { env: process.env });
      send(res, result.ok ? 200 : result.status || 502, result);
      return;
    }
    if (action === 'review') {
      const result = await reviewMistakes(body, { env: process.env });
      send(res, result.ok ? 200 : result.status || 502, result);
      return;
    }
    if (action !== 'generate') {
      send(res, 400, { ok: false, error: { code: 'unknown_action', message: 'Unknown action: ' + action } });
      return;
    }
    const result = await generateQuiz(body, { env: process.env });
    send(res, result.ok ? 200 : result.status || 502, result);
  } catch (error) {
    send(res, 500, {
      ok: false,
      error: {
        code: 'server_error',
        message: 'The QZ AI service hit an unexpected error.',
        hint: redactSecrets(error && error.message, [provider && provider.key]).slice(0, 300)
      }
    });
  }
}

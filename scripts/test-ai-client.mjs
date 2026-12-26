#!/usr/bin/env node
/**
 * QZ AI browser-client tests — no browser, no network, no dependencies.
 * Loads js/qz-ai.js into a bare vm context and stubs fetch.
 *
 *   node scripts/test-ai-client.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = fs.readFileSync(path.join(__dirname, '..', 'js', 'qz-ai.js'), 'utf8');

const queue = [];
let passed = 0;
const failures = [];

function test(name, fn) {
  queue.push({ name, fn });
}

function loadClient(fetchImpl, extraGlobals) {
  const ctx = {
    document: { querySelector: () => null },
    fetch: fetchImpl,
    AbortController,
    setTimeout,
    clearTimeout,
    console,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    Promise,
    Error
  };
  Object.assign(ctx, extraGlobals || {});
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(SOURCE, ctx);
  return ctx.QZAI;
}

const response = (status, payload) => ({ ok: status >= 200 && status < 300, status, json: async () => payload });

/* ---------------- capability probe classification ---------------- */

test('status maps a 404 to "no endpoint deployed"', async () => {
  const QZAI = loadClient(async () => response(404, {}));
  const status = await QZAI.status();
  assert.equal(status.reason, 'no_endpoint');
  assert.equal(status.configured, false);
  assert.equal(status.mode, 'offline');
});

test('status maps a 405 to "no endpoint deployed"', async () => {
  const QZAI = loadClient(async () => response(405, {}));
  assert.equal((await QZAI.status()).reason, 'no_endpoint');
});

test('status maps a 503 not_configured to the key-missing reason', async () => {
  const QZAI = loadClient(async () => response(503, { ok: false, error: { code: 'not_configured' } }));
  const status = await QZAI.status();
  assert.equal(status.reason, 'not_configured');
  assert.equal(status.configured, false);
});

test('status reports a live free provider with its fallback count', async () => {
  const QZAI = loadClient(async () => response(200, {
    ok: true,
    configured: true,
    mode: 'live',
    provider: 'gemini',
    providerLabel: 'Google AI Studio (Gemini)',
    model: 'gemini-flash-latest',
    models: ['gemini-flash-latest', 'gemini-3-flash', 'gemini-2.5-flash'],
    free: true
  }));
  const status = await QZAI.status();
  assert.equal(status.mode, 'live');
  assert.equal(status.free, true);
  assert.equal(status.fallbackCount, 2);
});

test('status survives a network failure', async () => {
  const QZAI = loadClient(async () => { throw new Error('fetch failed'); });
  assert.equal((await QZAI.status()).reason, 'unreachable');
});

test('status survives a non-JSON reply', async () => {
  const QZAI = loadClient(async () => ({ ok: true, status: 200, json: async () => { throw new Error('invalid json'); } }));
  const status = await QZAI.status();
  assert.equal(status.configured, false);
  assert.equal(status.reason, 'bad_response');
});

test('status is cached for the session unless forced', async () => {
  let calls = 0;
  const QZAI = loadClient(async () => { calls++; return response(200, { ok: true, configured: true, mode: 'demo', models: [] }); });
  await QZAI.status();
  await QZAI.status();
  assert.equal(calls, 1);
  await QZAI.status(true);
  assert.equal(calls, 2);
});

/* ---------------- request behaviour ---------------- */

test('generate posts the expected payload', async () => {
  let seen = null;
  const QZAI = loadClient(async (url, init) => {
    seen = { url: String(url), body: JSON.parse(init.body) };
    return response(200, { ok: true, questions: [] });
  });
  await QZAI.generate({ topic: 'Cell biology', count: 8, difficulty: 'hard', language: 'yo', audience: 'SS3', avoid: ['a'] });
  assert.equal(seen.url, '/api/quiz-ai');
  assert.equal(seen.body.action, 'generate');
  assert.equal(seen.body.topic, 'Cell biology');
  assert.equal(seen.body.count, 8);
  assert.equal(seen.body.difficulty, 'hard');
  assert.equal(seen.body.language, 'yo');
  assert.equal(seen.body.audience, 'SS3');
  assert.deepEqual(seen.body.avoid, ['a']);
});

test('a network failure becomes a friendly error instead of a throw', async () => {
  const QZAI = loadClient(async () => { throw new Error('boom'); });
  const result = await QZAI.generate({ topic: 'x' });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'network');
  assert.match(result.error.message, /Could not reach/);
});

test('a 429 from every free model surfaces the rate-limit sentence', async () => {
  const QZAI = loadClient(async () => response(429, { ok: false, error: { code: 'provider_rate_limited' } }));
  const result = await QZAI.generate({ topic: 'x' });
  assert.equal(result.ok, false);
  assert.match(result.error.message, /free model/i);
});

test('an unconfigured deployment tells the user to add a key', async () => {
  const QZAI = loadClient(async () => response(503, { ok: false, error: { code: 'not_configured' } }));
  const result = await QZAI.generate({ topic: 'x' });
  assert.equal(result.ok, false);
  assert.match(result.error.message, /server-side API key/i);
});

test('a 404 endpoint is reported as unavailable', async () => {
  const QZAI = loadClient(async () => response(404, null));
  const result = await QZAI.generate({ topic: 'x' });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'unavailable');
});

test('avoidFrom collects existing prompts', () => {
  const QZAI = loadClient(async () => response(200, {}));
  const avoid = QZAI.avoidFrom([{ question: 'One?' }, { q: 'Two?' }, { question: '   ' }, null, { question: 'Three?' }]);
  assert.deepEqual(avoid, ['One?', 'Two?', 'Three?']);
});

test('a custom endpoint override is honoured', async () => {
  let seen = null;
  const QZAI = loadClient(
    async (url) => { seen = String(url); return response(200, { ok: true, configured: true, mode: 'demo', models: [] }); },
    { QZ_AI_ENDPOINT: 'https://api.example.com/api/quiz-ai' }
  );
  await QZAI.status();
  assert.equal(seen, 'https://api.example.com/api/quiz-ai');
  assert.equal(QZAI.endpoint(), 'https://api.example.com/api/quiz-ai');
});

/* ---------------- run ---------------- */

for (const { name, fn } of queue) {
  try {
    const result = fn();
    if (result && typeof result.then === 'function') await result;
    passed++;
  } catch (error) {
    failures.push({ name, error });
  }
}

if (failures.length) {
  console.error('✖ ' + failures.length + ' AI client test(s) failed:\n');
  for (const failure of failures) {
    console.error('  • ' + failure.name);
    console.error('    ' + String(failure.error && failure.error.message).split('\n').slice(0, 4).join(' | '));
  }
  process.exitCode = 1;
} else {
  console.log('✓ All ' + passed + ' QZ AI client tests passed.');
}

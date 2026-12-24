import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

let hub;
try {
  hub = require('./internet-hub.cjs');
} catch {
  hub = require('../../js/qz-internet.js');
}

const CACHE = new Map(); // key -> { ts, data }
const TTL_MS = 15 * 60 * 1000;

function readBundledFeed() {
  try {
    const p = path.resolve(__dirname, '../../data/internet-feed.json');
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {}
  return null;
}

export async function getInternetSection(sectionKey, opts = {}) {
  const key = String(sectionKey || 'general').toLowerCase();
  const offset = Math.max(0, Number(opts.offset) || 0);
  const fresh = !!opts.fresh;
  const cacheKey = `sec:${key}:${offset}:${hub.utcDateKey()}`;

  if (!fresh && CACHE.has(cacheKey)) {
    const hit = CACHE.get(cacheKey);
    if (Date.now() - hit.ts < TTL_MS) return hit.data;
  }

  let result = null;
  if (!fresh && offset === 0) {
    const bundled = readBundledFeed();
    if (bundled && bundled.date === hub.utcDateKey() && bundled.sections && bundled.sections[key]) {
      result = bundled.sections[key];
    }
  }

  if (!result || fresh || offset > 0) {
    result = await hub.getSectionKnowledge(key, { offset, fresh, limit: 28, quizCount: 10, allowBundled: false });
  }

  if (!fresh && offset === 0) CACHE.set(cacheKey, { ts: Date.now(), data: result });
  return result;
}

export async function searchInternet(query, opts = {}) {
  const q = String(query || '').trim();
  const offset = Math.max(0, Number(opts.offset) || 0);
  const cacheKey = `search:${q.toLowerCase()}:${offset}`;
  if (CACHE.has(cacheKey)) {
    const hit = CACHE.get(cacheKey);
    if (Date.now() - hit.ts < 10 * 60 * 1000) return hit.data;
  }
  const result = await hub.searchInternetEverything(q, { offset, limit: Number(opts.limit) || 16 });
  CACHE.set(cacheKey, { ts: Date.now(), data: result });
  return result;
}

export async function getOnThisDay() {
  const cacheKey = `otd:${hub.utcDateKey()}`;
  if (CACHE.has(cacheKey)) {
    const hit = CACHE.get(cacheKey);
    if (Date.now() - hit.ts < 60 * 60 * 1000) return hit.data;
  }
  const result = await hub.getOnThisDayBundle(new Date());
  CACHE.set(cacheKey, { ts: Date.now(), data: result });
  return result;
}

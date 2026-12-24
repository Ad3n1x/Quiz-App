import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

// Load QZWebGen engine cleanly in both monorepo and standalone Render deployment
let webGen;
try {
  webGen = require('./web-gen.cjs');
} catch {
  webGen = require('../../js/qz-web-gen.js');
}

const TOPIC_CACHE = new Map(); // key: `${dayKey}:${topic}` -> pack
let lastRunAt = null;
let lastSources = [];
let lastError = null;
let schedulerTimer = null;

function loadBundledPackFromDisk() {
  try {
    const p1 = path.resolve(__dirname, '../../data/daily-quiz-pack.json');
    if (fs.existsSync(p1)) return JSON.parse(fs.readFileSync(p1, 'utf8'));
  } catch {}
  return null;
}

export async function getDailyQuizPack({ topic = 'mixed', count = 10, refresh = false } = {}) {
  const today = webGen.utcDateKey();
  const safeTopic = ['mixed', 'science', 'history', 'geography', 'tech', 'nature', 'africa'].includes(topic) ? topic : 'mixed';
  const safeCount = Math.max(3, Math.min(15, Number(count) || (safeTopic === 'mixed' ? 10 : 5)));
  const cacheKey = `${today}:${safeTopic}:${safeCount}`;

  if (!refresh && TOPIC_CACHE.has(cacheKey)) {
    return TOPIC_CACHE.get(cacheKey);
  }

  // Check bundled GitHub Actions worker pack first if it matches today and topic (zero-latency!)
  if (!refresh) {
    const bundled = loadBundledPackFromDisk();
    if (bundled && bundled.date === today) {
      const candidate = safeTopic === 'mixed' ? bundled.mixed : (bundled.topics && bundled.topics[safeTopic]);
      if (candidate && candidate.mode === 'live-web' && Array.isArray(candidate.questions) && candidate.questions.length >= safeCount) {
        const pack = { ...candidate, questions: candidate.questions.slice(0, safeCount), sourceWorker: 'github-actions-cron' };
        TOPIC_CACHE.set(cacheKey, pack);
        lastRunAt = bundled.generatedAt || new Date().toISOString();
        lastSources = pack.sources || [];
        return pack;
      }
    }
  }

  try {
    const pack = await webGen.generateDailyWebPack({
      date: today,
      topic: safeTopic,
      count: safeCount,
      timeoutMs: refresh ? 5000 : 4000,
      allowNetwork: true,
      freshRandom: !!refresh
    });
    pack.sourceWorker = 'live-server-worker';
    TOPIC_CACHE.set(cacheKey, pack);
    // Prune old UTC dates from memory cache
    for (const k of TOPIC_CACHE.keys()) {
      if (!k.startsWith(today + ':')) TOPIC_CACHE.delete(k);
    }
    lastRunAt = pack.generatedAt;
    lastSources = pack.sources || [];
    lastError = null;
    return pack;
  } catch (err) {
    lastError = String(err?.message || err);
    return {
      date: today,
      topic: safeTopic,
      generatedAt: new Date().toISOString(),
      mode: 'offline-notice',
      sourceWorker: 'server-offline',
      offline: true,
      offlineNotice: 'Live web feeds are temporarily unreachable. Please retry in a moment!',
      sources: [],
      questions: []
    };
  }
}

export function getDailyWorkerStatus() {
  return {
    ok: true,
    date: webGen.utcDateKey(),
    countdown: webGen.formatUtcCountdown(),
    lastRunAt,
    sources: lastSources,
    cachedPacks: TOPIC_CACHE.size,
    topics: webGen.TOPICS,
    lastError
  };
}

export function startDailyQuizScheduler() {
  if (schedulerTimer) return;
  // Warm up today's pack non-blockingly on startup
  getDailyQuizPack({ topic: 'mixed', count: 10 }).catch(() => {});
  // Check every 15 minutes for UTC midnight rollover and auto-refresh
  schedulerTimer = setInterval(() => {
    const today = webGen.utcDateKey();
    if (!TOPIC_CACHE.has(`${today}:mixed:10`)) {
      getDailyQuizPack({ topic: 'mixed', count: 10, refresh: true }).catch(() => {});
    }
  }, 15 * 60 * 1000);
  if (typeof schedulerTimer.unref === 'function') schedulerTimer.unref();
}

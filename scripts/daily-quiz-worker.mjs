#!/usr/bin/env node
/**
 * QZ Daily Internet Quiz Worker
 * Generates a fresh, explained, web-sourced quiz pack every day at midnight UTC.
 *
 * Sources (zero API keys required):
 *  - Wikipedia "On This Day" (real events from today's exact calendar date)
 *  - Wikipedia Live Educational Summaries (science, geography, tech, nature, history)
 *  - Open Trivia DB (keyless educational trivia API)
 *  - NASA Astronomy Picture of the Day (daily real space & astronomy facts)
 *  - QZ Verified Knowledge Vault (Wikipedia / NASA / UNESCO cited fallback for offline/restricted networks)
 *
 * Usage:
 *   node scripts/daily-quiz-worker.mjs
 *   node scripts/daily-quiz-worker.mjs --date=2026-12-24 --count=10
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

export function loadWebGen() {
  const code = fs.readFileSync(path.join(REPO_ROOT, 'js', 'qz-web-gen.js'), 'utf8');
  const sandbox = { module: { exports: {} }, exports: {}, console, Date, Math, JSON, Object, Array, Set, Map, Number, String, Boolean, RegExp, encodeURIComponent, decodeURIComponent, AbortController, setTimeout, clearTimeout, fetch: globalThis.fetch };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'qz-web-gen.js' });
  return sandbox.module.exports;
}

function parseArgs(argv) {
  const out = { date: '', count: 10, timeoutMs: 5000, write: true };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--date=')) out.date = arg.slice(7);
    else if (arg.startsWith('--count=')) out.count = Number(arg.slice(8)) || 10;
    else if (arg.startsWith('--timeout=')) out.timeoutMs = Number(arg.slice(10)) || 5000;
    else if (arg === '--no-write') out.write = false;
  }
  return out;
}

export async function buildDailyPackBundle(opts = {}) {
  const webGen = loadWebGen();
  const targetDate = opts.date ? new Date(opts.date + 'T12:00:00Z') : new Date();
  const dayKey = webGen.utcDateKey(targetDate);
  const count = Math.max(5, Math.min(15, Number(opts.count) || 10));
  const timeoutMs = Number(opts.timeoutMs) || 5000;

  const mixedPack = await webGen.generateDailyWebPack({
    date: targetDate,
    topic: 'mixed',
    count: count,
    timeoutMs: timeoutMs,
    allowNetwork: opts.allowNetwork !== false
  });

  // Also generate crisp 5-question topic packs for every learning track so players can dive into what they love!
  const topicKeys = ['science', 'history', 'geography', 'tech', 'nature', 'africa'];
  const topicPacks = {};

  for (const topicKey of topicKeys) {
    // Avoid hammering external APIs — only fetch live Wikipedia for 2 topics beyond mixed, use fast curated/live hybrid for the rest
    const liveTopic = opts.allowNetwork !== false && (topicKey === 'history' || topicKey === 'science');
    const tPack = await webGen.generateDailyWebPack({
      date: targetDate,
      topic: topicKey,
      count: 5,
      timeoutMs: liveTopic ? Math.min(timeoutMs, 4000) : 100,
      allowNetwork: liveTopic
    });
    topicPacks[topicKey] = tPack;
  }

  return {
    schemaVersion: 1,
    date: dayKey,
    generatedAt: new Date().toISOString(),
    worker: 'qz-daily-internet-worker',
    sources: mixedPack.sources,
    mixed: mixedPack,
    topics: topicPacks
  };
}

export function validateBundle(bundle) {
  if (!bundle || !bundle.date || !bundle.mixed || !Array.isArray(bundle.mixed.questions)) {
    throw new Error('Invalid daily quiz bundle structure');
  }
  if (bundle.mixed.questions.length < 5) {
    throw new Error('Daily mixed quiz must have at least 5 questions, got ' + bundle.mixed.questions.length);
  }
  for (const q of bundle.mixed.questions) {
    if (!q.q || !Array.isArray(q.a) || q.a.length !== 4 || !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) {
      throw new Error('Malformed question in daily pack: ' + JSON.stringify(q));
    }
    if (!q.why) {
      throw new Error('Educational explanation missing for question: ' + q.q);
    }
  }
  return true;
}

export function writeDailyBundleToRepo(bundle) {
  validateBundle(bundle);
  const dataDir = path.join(REPO_ROOT, 'data');
  fs.mkdirSync(dataDir, { recursive: true });

  const packPath = path.join(dataDir, 'daily-quiz-pack.json');
  fs.writeFileSync(packPath, JSON.stringify(bundle, null, 2) + '\n', 'utf8');

  const archivePath = path.join(dataDir, 'daily-archive.json');
  let archive = { schemaVersion: 1, updatedAt: new Date().toISOString(), packs: [] };
  if (fs.existsSync(archivePath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(archivePath, 'utf8'));
      if (prev && Array.isArray(prev.packs)) archive.packs = prev.packs;
    } catch {}
  }
  archive.packs = archive.packs.filter(p => p && p.date !== bundle.date);
  archive.packs.unshift(bundle);
  archive.packs = archive.packs.slice(0, 14); // Keep rolling 14-day archive
  archive.updatedAt = new Date().toISOString();
  fs.writeFileSync(archivePath, JSON.stringify(archive, null, 2) + '\n', 'utf8');

  return { packPath, archivePath, archiveCount: archive.packs.length };
}

export async function buildDailyInternetFeed(opts = {}) {
  const hubCode = fs.readFileSync(path.join(REPO_ROOT, 'js', 'qz-internet.js'), 'utf8');
  const sandbox = { module: { exports: {} }, exports: {}, console, Date, Math, JSON, Object, Array, Set, Map, Number, String, Boolean, RegExp, encodeURIComponent, decodeURIComponent, AbortController, setTimeout, clearTimeout, fetch: globalThis.fetch };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(hubCode, sandbox, { filename: 'qz-internet.js' });
  const hub = sandbox.module.exports;

  const targetDate = opts.date ? new Date(opts.date + 'T12:00:00Z') : new Date();
  const dayKey = hub.utcDateKey(targetDate);
  const allowNetwork = opts.allowNetwork !== false;

  const sectionKeys = ['math', 'physics', 'chemistry', 'general', 'biology', 'tech', 'daily'];
  const sections = {};
  for (const key of sectionKeys) {
    sections[key] = await hub.getSectionKnowledge(key, {
      offset: 0,
      fresh: allowNetwork,
      limit: 24,
      quizCount: 10,
      allowBundled: false
    });
  }

  const onThisDay = await hub.getOnThisDayBundle(targetDate);
  const countries = allowNetwork ? await hub.fetchAllCountries(4500).catch(() => hub.CORE_COUNTRIES) : hub.CORE_COUNTRIES;

  const feed = {
    schemaVersion: 2,
    date: dayKey,
    generatedAt: new Date().toISOString(),
    sources: ['Wikipedia', 'Wikipedia On This Day', 'Open Trivia DB (22 categories)', 'NASA APOD & Image Library', 'REST Countries', 'Open Library'],
    onThisDay,
    countriesCount: countries.length,
    countries: countries.slice(0, 250),
    sections
  };

  const dataDir = path.join(REPO_ROOT, 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const feedPath = path.join(dataDir, 'internet-feed.json');
  fs.writeFileSync(feedPath, JSON.stringify(feed, null, 2) + '\n', 'utf8');
  return { feedPath, sectionCount: sectionKeys.length, date: dayKey };
}

// Run directly when invoked via CLI
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = parseArgs(process.argv);
  console.log('[QZ Daily Worker] Generating fresh web-backed daily quiz pack...', args);
  buildDailyPackBundle(args)
    .then(bundle => {
      validateBundle(bundle);
      console.log('[QZ Daily Worker] Date:', bundle.date, '| Mode:', bundle.mixed.mode, '| Sources:', bundle.sources.join(', '));
      console.log('[QZ Daily Worker] Mixed questions:', bundle.mixed.questions.length, '| Topic packs:', Object.keys(bundle.topics).join(', '));
      if (args.write) {
        const written = writeDailyBundleToRepo(bundle);
        console.log('[QZ Daily Worker] Wrote:', path.relative(REPO_ROOT, written.packPath), '&', path.relative(REPO_ROOT, written.archivePath), '(' + written.archiveCount + ' archived days)');
        return buildDailyInternetFeed(args);
      }
      return null;
    })
    .then(feedOut => {
      if (feedOut) {
        console.log('[QZ Daily Worker] Built multi-section internet feed:', path.relative(REPO_ROOT, feedOut.feedPath), '(' + feedOut.sectionCount + ' sections)');
      }
    })
    .catch(err => {
      console.error('[QZ Daily Worker] Failed:', err);
      process.exit(1);
    });
}

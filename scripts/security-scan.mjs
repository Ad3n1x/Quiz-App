#!/usr/bin/env node
/**
 * QZ repository security scan — static checks that actually catch our failure modes.
 *
 *   node scripts/security-scan.mjs
 *
 * Not a general-purpose SAST. It encodes the specific ways this app could leak a
 * credential or ship server code to a browser.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const notes = [];

function fail(check, detail) { problems.push({ check, detail }); }
function note(check, detail) { notes.push({ check, detail }); }

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function walk(dir, filter, acc = []) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return acc;
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(rel, filter, acc);
    else if (filter(rel)) acc.push(rel);
  }
  return acc;
}

/* ------------------------------------------------------------------ *
 * 1. No credentials committed
 * ------------------------------------------------------------------ */

// Public by design: Firebase *web* config identifiers ship in every Firebase app.
const PUBLIC_ALLOWLIST = [
  'AIzaSyCbeI2bHtrcX4f8UzWoUBiyfN32ADNx8rw' // Firebase web API key (Firestore client config)
];

const SECRET_PATTERNS = [
  { name: 'Google API key', re: /AIza[0-9A-Za-z_-]{30,}/g },
  { name: 'OpenAI/Groq style key', re: /\b(?:sk|gsk|rk|or)-[A-Za-z0-9_-]{20,}/g },
  { name: 'Hugging Face token', re: /\bhf_[A-Za-z0-9]{20,}/g },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}/g },
  { name: 'Anthropic key', re: /\bsk-ant-[A-Za-z0-9_-]{20,}/g },
  { name: 'Private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g }
];

const scannedFiles = [
  ...walk('.', (rel) => /\.(html|css|js|mjs|json|md|yml|yaml|txt)$/.test(rel) && !rel.startsWith('data/'))
];

for (const rel of scannedFiles) {
  const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  for (const { name, re } of SECRET_PATTERNS) {
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(content)) !== null) {
      const value = match[0];
      if (PUBLIC_ALLOWLIST.some((allowed) => value.startsWith(allowed.slice(0, 20)))) continue;
      fail('secret-in-repo', rel + ' contains what looks like a ' + name + ': ' + value.slice(0, 8) + '…');
    }
  }
}

/* ------------------------------------------------------------------ *
 * 2. Secret files are ignored
 * ------------------------------------------------------------------ */

const gitignore = exists('.gitignore') ? read('.gitignore') : '';
for (const pattern of ['.env', '.env.local', '*.log']) {
  if (!gitignore.split('\n').some((line) => line.trim() === pattern)) {
    fail('gitignore', 'pattern "' + pattern + '" is missing from .gitignore');
  }
}

/* ------------------------------------------------------------------ *
 * 3. Server-only code never ships to the browser
 * ------------------------------------------------------------------ */

const serverFiles = ['lib/ai-quiz-core.mjs', 'api/quiz-ai.mjs'];
const htmlFiles = walk('.', (rel) => rel.endsWith('.html'));

for (const rel of htmlFiles) {
  const content = read(rel);
  for (const serverFile of serverFiles) {
    const base = path.basename(serverFile);
    if (content.includes(base)) fail('server-code-shipped', rel + ' references ' + base);
  }
  if (/process\.env/.test(content)) fail('server-code-shipped', rel + ' reads process.env in the browser');
}

/* ------------------------------------------------------------------ *
 * 4. The endpoint stays a thin, keyless boundary
 * ------------------------------------------------------------------ */

if (!exists('api/quiz-ai.mjs')) {
  fail('endpoint', 'api/quiz-ai.mjs is missing');
} else {
  const api = read('api/quiz-ai.mjs');

  // The handler must never echo request headers or bodies into a response.
  if (/JSON\.stringify\(\s*req\.headers/.test(api)) fail('endpoint', 'api echoes req.headers');
  if (/JSON\.stringify\(\s*body\s*\)/.test(api)) fail('endpoint', 'api echoes the request body');
  if (/console\.log\([^)]*body/.test(api)) fail('endpoint', 'api logs the request body');

  // Keys must never be imported from the environment into a response payload.
  if (/provider\.key/.test(api) && !/redactSecrets/.test(api)) {
    fail('endpoint', 'api touches provider.key without redaction');
  }
  if (!/redactSecrets/.test(api)) fail('endpoint', 'api never calls redactSecrets');

  // Rate limiting must exist and must not trust a client-supplied header order.
  if (!/createRateLimiter/.test(api)) fail('endpoint', 'api has no rate limiter');
  if (/x-forwarded-for[^\n]*split\(','\)\s*\[\s*0\s*\]/.test(api)) {
    fail('endpoint', 'api trusts the left-most X-Forwarded-For hop (spoofable)');
  }
}

const core = exists('lib/ai-quiz-core.mjs') ? read('lib/ai-quiz-core.mjs') : '';
if (core) {
  if (/JSON\.stringify\(\s*provider\s*\)/.test(core)) fail('core', 'core serialises the provider object (contains the key)');
  if (/\.\.\.provider\s*[,}]/.test(core.replace(/\.\.\.provider,\s*model/g, ''))) {
    note('core', 'provider objects are spread in places — check none of those reach a response');
  }
  if (!/export function redactSecrets/.test(core)) fail('core', 'redactSecrets is missing');
  if (!/export function clientIp/.test(core)) fail('core', 'clientIp is missing');
  if (!/export function createRateLimiter/.test(core)) fail('core', 'createRateLimiter is missing');
  if (!/safeBaseUrl/.test(core)) fail('core', 'outbound base URLs are not validated');
}

/* ------------------------------------------------------------------ *
 * 5. Browser code: no dynamic code execution, no untrusted HTML
 * ------------------------------------------------------------------ */

const browserScripts = walk('js', (rel) => rel.endsWith('.js'));
for (const rel of browserScripts) {
  const content = read(rel);
  if (/\beval\s*\(/.test(content)) fail('browser-code', rel + ' uses eval()');
  if (/new\s+Function\s*\(/.test(content)) fail('browser-code', rel + ' uses new Function()');
  if (/document\.write\s*\(/.test(content)) fail('browser-code', rel + ' uses document.write()');
}

// AI output must be escaped before it lands in the DOM.
const studio = exists('js/qz-studio.js') ? read('js/qz-studio.js') : '';
if (studio && !/esc\(q\.question\)|esc\(q\.options|esc\(opt\)/.test(studio)) {
  fail('browser-code', 'qz-studio.js does not appear to escape question values');
}
const engine = exists('js/qz-engine.js') ? read('js/qz-engine.js') : '';
if (engine && !/esc\(a\.questionObj\.why\)/.test(engine)) {
  fail('browser-code', 'qz-engine.js does not escape explanation text');
}
const client = exists('js/qz-ai.js') ? read('js/qz-ai.js') : '';
if (client && /innerHTML\s*=/.test(client)) fail('browser-code', 'js/qz-ai.js writes innerHTML');

/* ------------------------------------------------------------------ *
 * 6. Serverless config sanity
 * ------------------------------------------------------------------ */

if (exists('vercel.json')) {
  try {
    const config = JSON.parse(read('vercel.json'));
    const fn = config.functions && config.functions['api/quiz-ai.mjs'];
    if (!fn || !fn.maxDuration) note('vercel', 'no maxDuration set for api/quiz-ai.mjs');
    else if (fn.maxDuration > 60) note('vercel', 'maxDuration ' + fn.maxDuration + 's is longer than the internal 45s budget needs');
  } catch (e) {
    fail('vercel', 'vercel.json is not valid JSON');
  }
} else {
  note('vercel', 'no vercel.json (the function falls back to the platform default timeout)');
}

/* ------------------------------------------------------------------ *
 * report
 * ------------------------------------------------------------------ */

console.log('QZ security scan — ' + scannedFiles.length + ' files, ' + browserScripts.length + ' browser scripts\n');

for (const n of notes) console.log('  note   ' + n.check + ': ' + n.detail);
if (notes.length) console.log('');

if (problems.length) {
  console.error('✖ ' + problems.length + ' problem(s) found:\n');
  for (const p of problems) console.error('  FAIL   ' + p.check + ': ' + p.detail);
  process.exitCode = 1;
} else {
  console.log('✓ No problems found: no secrets in the repo, server code stays server-side,');
  console.log('  the endpoint is rate limited and redacting, browser code has no eval/innerHTML.');
}

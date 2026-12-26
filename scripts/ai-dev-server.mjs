#!/usr/bin/env node
/**
 * QZ AI Dev Server — static QZ + the /api/quiz-ai endpoint, locally, with zero build.
 *
 *   node scripts/ai-dev-server.mjs                 # demo mode unless a key is set
 *   GEMINI_API_KEY=xxx node scripts/ai-dev-server.mjs   # real generation
 *   PORT=3000 node scripts/ai-dev-server.mjs --no-mock   # error out if unconfigured
 *
 * This is a development convenience only. In production the same handler runs as a
 * Vercel serverless function at api/quiz-ai.mjs.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveProvider, resolveProviders, isMockMode } from '../lib/ai-quiz-core.mjs';
import handler from '../api/quiz-ai.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const args = new Set(process.argv.slice(2));

if (resolveProvider(process.env) === null && !isMockMode(process.env) && !args.has('--no-mock')) {
  process.env.QZ_AI_MOCK = '1';
  console.log('ℹ  No provider key found → starting in DEMO mode (real questions, clearly labelled).');
}
if (args.has('--no-mock') && resolveProvider(process.env) === null) {
  console.error('✖ --no-mock was passed but no provider key is set (GEMINI_API_KEY / OPENAI_API_KEY / ...).');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

/** Minimal Vercel-style req/res shim so api/quiz-ai.mjs runs unchanged. */
function nodeToVercel(req, res, url) {
  req.query = Object.fromEntries(url.searchParams.entries());
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (payload) => {
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(payload));
    return res;
  };
  res.send = (payload) => {
    if (payload && typeof payload === 'object') return res.json(payload);
    res.end(String(payload == null ? '' : payload));
    return res;
  };
  return { req, res };
}

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const candidate = path.resolve(ROOT, '.' + (decoded === '/' ? '/index.html' : decoded));
  if (!candidate.startsWith(ROOT)) return null;
  return candidate;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));

  if (url.pathname === '/api/quiz-ai') {
    try {
      nodeToVercel(req, res, url);
      await handler(req, res);
    } catch (error) {
      if (!res.headersSent) res.statusCode = 500;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ ok: false, error: { code: 'server_error', message: String(error && error.message) } }));
    }
    return;
  }

  // Vercel serves /api/* as functions; keep the static server honest about it.
  if (url.pathname.startsWith('/api/')) {
    res.statusCode = 404;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: { code: 'not_found', message: 'No such API route.' } }));
    return;
  }

  let filePath = safePath(url.pathname);
  if (!filePath) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }
  try {
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
  } catch (e) {
    res.statusCode = 404;
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.end('<h1>404</h1><p>Not found: ' + url.pathname + '</p>');
    return;
  }

  fs.readFile(filePath, (error, buffer) => {
    if (error) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    res.setHeader('content-type', MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
    res.setHeader('cache-control', 'no-store');
    res.end(req.method === 'HEAD' ? undefined : buffer);
  });
});

server.listen(PORT, HOST, () => {
  const provider = resolveProvider(process.env);
  console.log('QZ AI dev server → http://localhost:' + PORT + '/');
  console.log('  AI endpoint     : /api/quiz-ai');
  if (isMockMode(process.env)) {
    console.log('  Generation mode : DEMO (no key needed)');
    console.log('  Tip             : add a free key — GEMINI_API_KEY (aistudio.google.com) or GROQ_API_KEY (console.groq.com)');
  } else if (provider) {
    console.log('  Main provider   : ' + provider.label + ' · ' + provider.model + (provider.free ? ' (free tier)' : ' (PAID)'));
    console.log('  Model fallbacks : ' + (provider.models.length > 1 ? provider.models.slice(1).join(', ') : 'none'));
    const rescue = resolveProviders(process.env).slice(1);
    console.log('  Rescue providers: ' + (rescue.length ? rescue.map((p) => p.label).join(' → ') : 'none'));
  } else {
    console.log('  Generation mode : unconfigured');
  }
});

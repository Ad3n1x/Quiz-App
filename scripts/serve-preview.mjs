import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const ROOT = process.cwd();
const LIVE_DIST = path.join(ROOT, 'qz-live', 'dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.ts': 'text/plain; charset=utf-8',
  '.tsx': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

// If qz-live/backend deps are installed, mount the real QZ Live API + Socket.IO right in-process!
let liveServer = null;
try {
  process.env.QZ_NO_LISTEN = '1';
  const mod = await import(path.join(ROOT, 'qz-live', 'backend', 'server.js'));
  const PORT = Number(process.env.PORT || 3000);
  const { app, server } = mod;

  app.use((req, res, next) => {
    const reqPath = decodeURIComponent((req.path || '/').split('?')[0]);
    if (reqPath.startsWith('/api/') || reqPath.startsWith('/socket.io')) return next();

    // Serve built qz-live React SPA under /qz-live/*
    if (reqPath === '/qz-live' || reqPath.startsWith('/qz-live/')) {
      const sub = reqPath.replace(/^\/qz-live\/?/, '');
      const target = (!sub || sub === 'index.html')
        ? path.join(LIVE_DIST, 'index.html')
        : path.join(LIVE_DIST, sub);
      if (fs.existsSync(target) && fs.statSync(target).isFile()) {
        const ext = path.extname(target).toLowerCase();
        res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
        return fs.createReadStream(target).pipe(res);
      }
      // Fallback to repo qz-live files if dist wasn't built
      const fb = path.join(ROOT, 'qz-live', sub || 'index.html');
      if (fs.existsSync(fb) && fs.statSync(fb).isFile()) {
        const ext = path.extname(fb).toLowerCase();
        res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
        return fs.createReadStream(fb).pipe(res);
      }
      return res.status(404).send('QZ Live asset not found');
    }

    // Serve main static QZ Hub from repository root
    let rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
    const resolved = path.resolve(ROOT, rel);
    if (!resolved.startsWith(ROOT)) return res.status(403).send('Forbidden');
    if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
      const idx = path.join(resolved, 'index.html');
      if (fs.existsSync(idx)) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return fs.createReadStream(idx).pipe(res);
      }
    }
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      const ext = path.extname(resolved).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      return fs.createReadStream(resolved).pipe(res);
    }
    return res.status(404).send('Not Found: ' + reqPath);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log('QZ Full Preview Server running on http://0.0.0.0:' + PORT + ' (Hub + QZ Live + Live API)');
  });
} catch (err) {
  console.error('Failed to start preview server:', err);
  process.exit(1);
}

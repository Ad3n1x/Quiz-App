import express from 'express';
import cors from 'cors';
import http from 'node:http';
import { createHash, randomBytes, randomInt as cryptoRandomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import pg from 'pg';
import { Server } from 'socket.io';

const { Pool } = pg;
const app = express();
const server = http.createServer(app);
const allowedOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map(value => value.trim())
  .filter(Boolean);
if (process.env.NODE_ENV === 'production' && allowedOrigins.length === 0) {
  throw new Error('FRONTEND_ORIGIN must contain the exact production frontend origin(s).');
}
const corsOptions = {
  origin(origin, callback) {
    // Non-browser clients may omit Origin; browser origins must be explicitly allowlisted.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
  optionsSuccessStatus: 204,
};
const io = new Server(server, { cors: corsOptions });
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  next();
});
app.use(cors(corsOptions));
app.use(express.json({ limit: '64kb', strict: true }));

if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required in production; in-memory storage is development-only.');
}
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: (process.env.DATABASE_URL.includes('localhost') || process.env.DATABASE_URL.includes('127.0.0.1')) ? false : { rejectUnauthorized: true },
  max: 10,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
}) : null;
const ROOM_CREDENTIAL_TTL_MS = 24 * 60 * 60 * 1000;
const memoryRooms = new Map();
const memoryDailyScores = new Map();
let dailyNewsCache = { day: '', fetchedAt: 0, questions: [], sources: [] };
async function init() {
  if (pool) await pool.query(`
    CREATE TABLE IF NOT EXISTS qz_rooms (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      status TEXT NOT NULL,
      data JSONB NOT NULL,
      created_at BIGINT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS qz_rooms_code_status_idx ON qz_rooms(code, status);
    CREATE TABLE IF NOT EXISTS qz_daily_scores (day TEXT NOT NULL, player_id TEXT NOT NULL, name TEXT NOT NULL, score INTEGER NOT NULL CHECK (score >= 0 AND score <= 20), updated_at BIGINT NOT NULL, PRIMARY KEY (day, player_id));
    CREATE INDEX IF NOT EXISTS qz_daily_scores_rank_idx ON qz_daily_scores(day, score DESC, updated_at ASC);
    ALTER TABLE qz_daily_scores DROP CONSTRAINT IF EXISTS qz_daily_scores_score_check;
    ALTER TABLE qz_daily_scores ADD CONSTRAINT qz_daily_scores_score_check CHECK (score >= 0 AND score <= 20);
  `);
}
async function saveRoom(room) {
  if (pool) {
    await pool.query(
      'INSERT INTO qz_rooms (id, code, status, data, created_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO UPDATE SET code=$2,status=$3,data=$4',
      [room.id, room.code, room.status, JSON.stringify(room), room.created_at]
    );
  } else memoryRooms.set(room.id, room);
  io.to('room:' + room.id).emit('entity.update', { v: 1, type: 'entity.update', payload: { entity_type: 'room', entity_id: room.id, data: roomResponse(room).room } });
}
async function getRoom(id) {
  if (pool) {
    const result = await pool.query('SELECT data FROM qz_rooms WHERE id=$1', [id]);
    return result.rows[0]?.data || null;
  }
  return memoryRooms.get(id) || null;
}
async function allRooms() {
  if (pool) return (await pool.query('SELECT data FROM qz_rooms ORDER BY created_at DESC LIMIT 500')).rows.map(r => r.data);
  return [...memoryRooms.values()].slice(-500);
}
io.use(async (socket, next) => {
  try {
    const roomId = typeof socket.handshake.auth?.room_id === 'string' ? socket.handshake.auth.room_id : '';
    const token = typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : '';
    if (!roomId || !token) return next(new Error('Room authorization required.'));
    const room = await getRoom(roomId);
    if (!room) return next(new Error('Room not found.'));
    const isHost = validHostToken(room, token, 'host_token_hash', 'host_token_expires_at');
    const player = room.players.find(item => validHostToken(item, token, 'player_token_hash', 'player_token_expires_at'));
    if (!isHost && !player) return next(new Error('Room authorization failed.'));
    socket.data.roomId = roomId;
    socket.data.isHost = isHost;
    socket.data.playerId = player?.id || null;
    return next();
  } catch {
    return next(new Error('Room authorization unavailable.'));
  }
});
io.on('connection', socket => {
  const roomId = socket.data.roomId;
  socket.join('room:' + roomId);
});
function fail(res, status, message) { return res.status(status).json({ error: message }); }
function roomResponse(room) {
  if (!room) return { room: null };
  // Never send answer keys to clients while a game is in progress.
  // The server remains the sole authority that checks answers and awards points.
  const { host_token_hash, host_token_expires_at, answers, ...publicRoom } = room;
  const safeRoom = {
    ...publicRoom,
    questions: room.questions.map(({ answer, ...question }) => question),
    players: room.players.map(player => {
      const { player_token_hash, player_token_expires_at, last_answer, ...publicPlayer } = player;
      return room.status === 'results' || room.status === 'finished'
        ? { ...publicPlayer, last_answer }
        : publicPlayer;
    }),
  };
  return { room: safeRoom };
}
function cleanName(value) { return typeof value === 'string' ? value.trim().slice(0, 24) : ''; }
function codeFor() { return String(cryptoRandomInt(100000, 1000000)); }
function tokenHash(token) { return createHash('sha256').update(token).digest(); }
function validHostToken(record, token, hashField = 'host_token_hash', expiryField = 'host_token_expires_at') {
  if (typeof token !== 'string' || !record[hashField]) return false;
  const expiresAt = Number(record[expiryField] || 0);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;
  try {
    const expected = Buffer.from(record[hashField], 'hex');
    const supplied = tokenHash(token);
    return expected.length === supplied.length && timingSafeEqual(expected, supplied);
  } catch { return false; }
}
async function route(req, res) {
  try {
    const { method, path } = req;
    if (method === 'GET' && path === '/api/_healthcheck') {
      if (pool) await pool.query('SELECT 1');
      if (process.env.NODE_ENV === 'production' && !pool) return fail(res, 503, 'Persistent storage is unavailable.');
      return res.json({ status: 'ok', storage: pool ? 'postgres' : 'development-memory' });
    }
    if (method === 'GET' && path === '/api/daily/questions') {
      const day = String(req.query.day || new Date().toISOString().slice(0, 10));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day !== new Date().toISOString().slice(0, 10)) return fail(res, 400, 'The news challenge is available for today only.');
      if (dailyNewsCache.day === day && Date.now() - dailyNewsCache.fetchedAt < 30 * 60 * 1000) return res.json({ day, questions: dailyNewsCache.questions, sources: dailyNewsCache.sources, cached: true });
      const feeds = [
        'https://news.google.com/rss?hl=en-NG&gl=NG&ceid=NG:en',
        'https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-NG&gl=NG&ceid=NG:en',
        'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-NG&gl=NG&ceid=NG:en',
        'https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=en-NG&gl=NG&ceid=NG:en',
        'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-NG&gl=NG&ceid=NG:en',
        'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=en-NG&gl=NG&ceid=NG:en'
      ];
      const decode = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      const collected = new Map();
      await Promise.all(feeds.map(async url => {
        try {
          const response = await fetch(url, { headers: { 'User-Agent': 'QZ-Daily-Quiz/1.0' }, signal: AbortSignal.timeout(7000) });
          if (!response.ok) return;
          const xml = await response.text();
          const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
          for (const item of items) {
            const titleMatch = item.match(/<title>([\s\S]*?)<\/title>/);
            const linkMatch = item.match(/<link>([\s\S]*?)<\/link>/);
            if (!titleMatch || !linkMatch) continue;
            const title = decode(titleMatch[1].replace(/<!\[CDATA\[|\]\]>/g, '')).trim();
            const link = decode(linkMatch[1].trim());
            if (title.length > 18 && title.length < 180 && link.startsWith('http')) collected.set(title.toLowerCase(), { title, link });
          }
        } catch (error) { console.warn('News feed unavailable:', url, error.message); }
      }));
      const headlines = [...collected.values()];
      if (headlines.length < 80) return fail(res, 503, 'Could not collect enough current news headlines. Please try again shortly.');
      let seed = Number(day.replaceAll('-', '')) >>> 0;
      const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      for (let i = headlines.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [headlines[i], headlines[j]] = [headlines[j], headlines[i]]; }
      const selected = headlines.slice(0, 80);
      const questions = [];
      for (let i = 0; i < 20; i++) {
        const group = selected.slice(i * 4, i * 4 + 4);
        const correct = Math.floor(random() * 4);
        const target = group[correct];
        questions.push({ q: 'Which of these headlines appeared in today’s online news?', a: group.map(item => item.title), correct, why: 'Source: Google News. Read the report: ' + target.link, source: target.link });
      }
      dailyNewsCache = { day, fetchedAt: Date.now(), questions, sources: [...new Set(questions.map(q => q.source))] };
      return res.json({ day, questions, sources: dailyNewsCache.sources, cached: false });
    }
    if (method === 'GET' && path === '/api/daily/leaderboard') {
      const day = String(req.query.day || new Date().toISOString().slice(0, 10));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail(res, 400, 'Invalid challenge date.');
      let entries;
      if (pool) {
        const result = await pool.query('SELECT name, score, updated_at FROM qz_daily_scores WHERE day=$1 ORDER BY score DESC, updated_at ASC LIMIT 50', [day]);
        entries = result.rows.map(r => ({ name: r.name, score: Number(r.score), updated_at: Number(r.updated_at) }));
      } else {
        entries = [...memoryDailyScores.values()].filter(x => x.day === day).sort((a,b) => b.score-a.score || a.updated_at-b.updated_at).slice(0,50);
      }
      return res.json({ day, entries });
    }
    if (method === 'POST' && path === '/api/daily/score') {
      // Client-supplied scores are not proof of completed attempts.
      // Keep leaderboard reads available, but disable writes until signed,
      // server-verified challenge attempts are implemented.
      return fail(res, 503, 'Leaderboard submissions are temporarily paused while score verification is upgraded.');
    }
    if (method === 'GET' && path.startsWith('/api/rooms/')) {
      const id = decodeURIComponent(path.slice('/api/rooms/'.length));
      const room = await getRoom(id);
      return room ? res.json(roomResponse(room)) : fail(res, 404, 'Room not found.');
    }
    if (method === 'POST' && path === '/api/rooms') {
      const host = cleanName(req.body?.host_name);
      const questions = Array.isArray(req.body?.questions) ? req.body.questions.slice(0, 20) : [];
      if (!host || !questions.length) return fail(res, 400, 'Add a host name and at least one question.');
      for (const q of questions) {
        if (!q || typeof q.text !== 'string' || !q.text.trim() || !Array.isArray(q.options) || q.options.length !== 4 || q.options.some(o => typeof o !== 'string' || !o.trim()) || !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) {
          return fail(res, 400, 'Each question needs a prompt, four options and one correct answer.');
        }
        q.text = q.text.trim().slice(0, 240);
        q.options = q.options.map(o => o.trim().slice(0, 120));
        q.seconds = Math.min(60, Math.max(5, Number(q.seconds) || 15));
        q.explanation = String(q.explanation || '').slice(0, 500);
      }
      let code = codeFor();
      const existing = await allRooms();
      for (let attempt = 0; attempt < 10 && existing.some(r => r.code === code && r.status !== 'finished'); attempt++) code = codeFor();
      const hostToken = randomBytes(32).toString('base64url');
      const room = { id: randomUUID(), code, host_name: host, host_token_hash: tokenHash(hostToken).toString('hex'), host_token_expires_at: Date.now() + ROOM_CREDENTIAL_TTL_MS, status: 'lobby', current_index: 0, questions, players: [], answers: {}, question_started_at: 0, created_at: Date.now() };
      await saveRoom(room);
      return res.json({ ...roomResponse(room), host_token: hostToken });
    }
    if (method === 'POST' && path === '/api/rooms/join') {
      const code = String(req.body?.code || '').trim();
      const name = cleanName(req.body?.name);
      if (!/^\d{6}$/.test(code) || !name) return fail(res, 400, 'Enter a valid PIN and player name.');
      const room = (await allRooms()).find(r => r.code === code && r.status === 'lobby');
      if (!room) return fail(res, 404, 'That PIN is invalid or the game has already started.');
      if (room.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return fail(res, 409, 'That name is already taken in this room.');
      const playerToken = randomBytes(32).toString('base64url');
      const player = { id: 'p_' + randomUUID().replaceAll('-', '').slice(0, 12), room_id: room.id, name, player_token_hash: tokenHash(playerToken).toString('hex'), player_token_expires_at: Date.now() + ROOM_CREDENTIAL_TTL_MS, score: 0, joined_at: Date.now() };
      room.players.push(player);
      await saveRoom(room);
      const publicPlayer = roomResponse(room).room.players.find(p => p.id === player.id);
      return res.json({ room: roomResponse(room).room, player: publicPlayer, player_token: playerToken });
    }
    const match = path.match(/^\/api\/rooms\/([^/]+)\/(start|answer|advance)$/);
    if (method === 'POST' && match) {
      const room = await getRoom(decodeURIComponent(match[1]));
      if (!room) return fail(res, 404, 'Room not found.');
      const action = match[2];
      if (action === 'start') {
        if (!validHostToken(room, req.body?.host_token, 'host_token_hash', 'host_token_expires_at')) return fail(res, 403, 'Host authorization failed. Recreate the room if the host key was lost.');
        if (room.status !== 'lobby') return fail(res, 409, 'This game has already started.');
        if (!room.players.length) return fail(res, 400, 'At least one player must join first.');
        room.status = 'question'; room.current_index = 0; room.answers = {}; room.question_started_at = Date.now();
      } else if (action === 'answer') {
        const playerId = String(req.body?.player_id || '');
        const answer = Number(req.body?.answer);
        const player = room.players.find(p => p.id === playerId);
        const question = room.questions[room.current_index];
        if (!player || !validHostToken(player, req.body?.player_token, 'player_token_hash', 'player_token_expires_at') || !Number.isInteger(answer) || answer < 0 || answer > 3) return fail(res, 403, 'Player authorization failed or answer is invalid.');
        if (room.status !== 'question' || !question) return fail(res, 409, 'This question is not accepting answers.');
        if (Date.now() > room.question_started_at + question.seconds * 1000) return fail(res, 409, 'Time is up.');
        if (room.answers[playerId] !== undefined) return fail(res, 409, 'Your answer is already locked.');
        const correct = answer === question.answer;
        const elapsed = Date.now() - room.question_started_at;
        const speedBonus = correct ? Math.max(0, Math.round((1 - elapsed / (question.seconds * 1000)) * 500)) : 0;
        const multiplier = room.current_index === room.questions.length - 1 ? 2 : 1;
        room.answers[playerId] = answer;
        room.players = room.players.map(p => p.id === playerId ? { ...p, score: p.score + (correct ? (1000 + speedBonus) * multiplier : 0), last_answer: answer, answered: true } : p);
      } else {
        if (!validHostToken(room, req.body?.host_token)) return fail(res, 403, 'Host authorization failed. Recreate the room if the host key was lost.');
        if (room.status === 'lobby' || room.status === 'finished') return fail(res, 409, 'The game cannot advance from this state.');
        if (room.status === 'question') {
          room.status = 'results';
          room.last_question_correct = room.questions[room.current_index].answer;
        } else if (room.current_index >= room.questions.length - 1) {
          room.status = 'finished';
        } else {
          room.status = 'question'; room.current_index += 1; room.answers = {}; room.question_started_at = Date.now();
          room.players = room.players.map(p => ({ ...p, answered: false, last_answer: undefined }));
        }
      }
      await saveRoom(room);
      return res.json(roomResponse(room));
    }
    return fail(res, 404, 'Route not found.');
  } catch (error) {
    console.error(error);
    return fail(res, 500, 'Server error. Please try again.');
  }
}
app.use(route);
const port = Number(process.env.PORT || 10000);
init().then(() => server.listen(port, '0.0.0.0', () => console.log('QZ API listening on ' + port))).catch(error => {
  console.error('Database initialization failed', error);
  process.exit(1);
});

import express from 'express';
import cors from 'cors';
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { Server } from 'socket.io';
import { getDailyQuizPack, getDailyWorkerStatus, startDailyQuizScheduler } from './daily-worker.js';
import { getInternetSection, searchInternet, getOnThisDay } from './internet-hub.js';

const { Pool } = pg;
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_ORIGIN ? process.env.FRONTEND_ORIGIN.split(',').map(x => x.trim()) : true,
    methods: ['GET', 'POST']
  },
});
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN ? process.env.FRONTEND_ORIGIN.split(',').map(x => x.trim()) : true
}));
app.use(express.json({ limit: '1mb' }));

const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
}) : null;

const memoryRooms = new Map();
const subscriptions = new Map();
const memoryDailyScores = new Map();
const ROOM_TTL_MS = 6 * 60 * 60 * 1000;
const GRACE_MS = 15 * 60 * 1000;
let dailyNewsCache = { day: '', fetchedAt: 0, questions: [], sources: [] };

function todayUtcKey() { return new Date().toISOString().slice(0, 10); }
function yesterdayUtcKey() { return new Date(Date.now() - 86400000).toISOString().slice(0, 10); }
function isValidDailyDay(day) {
  const today = todayUtcKey();
  if (day === today) return true;
  // Allow 15-minute grace window across midnight UTC
  const minsPastMidnight = (Date.now() % 86400000) / 60000;
  return day === yesterdayUtcKey() && minsPastMidnight <= 15;
}

function pruneMemoryRooms() {
  const cutoff = Date.now() - ROOM_TTL_MS;
  for (const [id, r] of memoryRooms.entries()) {
    if (r.status === 'finished' && r.created_at < Date.now() - 30 * 60 * 1000) {
      memoryRooms.delete(id);
    } else if (r.created_at < cutoff) {
      memoryRooms.delete(id);
    }
  }
}

// Anti-cheat sanitizer: NEVER leak host_key or question answers/explanations during active question phase!
function sanitizeRoom(room, { isHost = false } = {}) {
  const isRevealed = room.status === 'results' || room.status === 'finished';
  const questions = (room.questions || []).map((q, idx) => {
    if (isRevealed && idx === room.current_index) {
      return {
        text: q.text,
        options: q.options,
        answer: q.answer,
        seconds: q.seconds,
        explanation: q.explanation || ''
      };
    }
    return {
      text: q.text,
      options: q.options,
      seconds: q.seconds
    };
  });
  const out = {
    id: room.id,
    code: room.code,
    host_name: room.host_name,
    status: room.status,
    current_index: room.current_index,
    questions,
    total_questions: (room.questions || []).length,
    players: room.players || [],
    answers_count: Object.keys(room.answers || {}).length,
    answered_ids: Object.keys(room.answers || {}),
    question_started_at: room.question_started_at,
    created_at: room.created_at,
    last_question_correct: isRevealed ? room.last_question_correct : undefined
  };
  if (isHost && room.host_key) out.host_key = room.host_key;
  return out;
}

async function init() {
  startDailyQuizScheduler();
  if (pool) await pool.query(`
    CREATE TABLE IF NOT EXISTS qz_rooms (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      status TEXT NOT NULL,
      data JSONB NOT NULL,
      created_at BIGINT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS qz_rooms_code_status_idx ON qz_rooms(code, status);
    CREATE TABLE IF NOT EXISTS qz_daily_scores (
      day TEXT NOT NULL,
      player_id TEXT NOT NULL,
      name TEXT NOT NULL,
      score INTEGER NOT NULL CHECK (score >= 0 AND score <= 20),
      updated_at BIGINT NOT NULL,
      PRIMARY KEY (day, player_id)
    );
    CREATE INDEX IF NOT EXISTS qz_daily_scores_rank_idx ON qz_daily_scores(day, score DESC, updated_at ASC);
    ALTER TABLE qz_daily_scores DROP CONSTRAINT IF EXISTS qz_daily_scores_score_check;
    ALTER TABLE qz_daily_scores ADD CONSTRAINT qz_daily_scores_score_check CHECK (score >= 0 AND score <= 20);
  `);
  setInterval(pruneMemoryRooms, 10 * 60 * 1000).unref();
  if (pool) {
    setInterval(async () => {
      try {
        await pool.query('DELETE FROM qz_rooms WHERE created_at < $1', [Date.now() - ROOM_TTL_MS]);
      } catch {}
    }, 30 * 60 * 1000).unref();
  }
}

async function saveRoom(room) {
  if (pool) {
    await pool.query(
      'INSERT INTO qz_rooms (id, code, status, data, created_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO UPDATE SET code=$2,status=$3,data=$4',
      [room.id, room.code, room.status, JSON.stringify(room), room.created_at]
    );
  } else {
    memoryRooms.set(room.id, room);
  }
  // Always broadcast the sanitized public view so players never receive answers or host_key prematurely!
  const publicData = sanitizeRoom(room, { isHost: false });
  const targets = [...(subscriptions.get(room.id) || [])];
  if (targets.length) {
    io.to(targets).emit('entity.update', { v: 1, type: 'entity.update', payload: { entity_type: 'room', entity_id: room.id, data: publicData } });
  }
}

async function getRoom(id) {
  if (pool) {
    const result = await pool.query('SELECT data FROM qz_rooms WHERE id=$1', [id]);
    return result.rows[0]?.data || null;
  }
  return memoryRooms.get(id) || null;
}

async function allRooms() {
  pruneMemoryRooms();
  if (pool) return (await pool.query('SELECT data FROM qz_rooms ORDER BY created_at DESC LIMIT 500')).rows.map(r => r.data);
  return [...memoryRooms.values()].slice(-500);
}

function fail(res, status, message) { return res.status(status).json({ error: message }); }
function roomResponse(room, opts) { return { room: sanitizeRoom(room, opts) }; }
function cleanName(value) { return typeof value === 'string' ? value.trim().slice(0, 24) : ''; }
function cleanAvatar(value) { return typeof value === 'string' && value.trim() ? value.trim().slice(0, 4) : '⚡'; }
function codeFor() { return String(Math.floor(100000 + Math.random() * 900000)); }
function isAuthorizedHost(room, body) {
  if (!body) return false;
  if (room.host_key && typeof body.host_key === 'string' && body.host_key === room.host_key) return true;
  // Backward-compatible check if legacy client sends only host_name and room has no key
  if (!room.host_key && cleanName(body.host_name) === room.host_name) return true;
  return false;
}

async function route(req, res, next) {
  try {
    const { method, path } = req;
    if (!path || !path.startsWith('/api/')) {
      if (typeof next === 'function') return next();
      return fail(res, 404, 'Route not found.');
    }
    if (method === 'GET' && path === '/api/_healthcheck') return res.json({ message: 'Success', status: 'ok', uptime: Math.floor(process.uptime()) });

    if (method === 'GET' && path === '/api/daily-quiz/status') {
      return res.json(getDailyWorkerStatus());
    }

    if (method === 'GET' && path === '/api/daily-quiz') {
      const topic = String(req.query.topic || 'mixed').toLowerCase();
      const count = Number(req.query.count || (topic === 'mixed' ? 10 : 5));
      const refresh = req.query.refresh === '1' || req.query.refresh === 'true';
      const pack = await getDailyQuizPack({ topic, count, refresh });
      return res.json(pack);
    }

    if (method === 'GET' && path === '/api/internet/section') {
      const section = String(req.query.section || 'general').toLowerCase();
      const offset = Number(req.query.offset || 0);
      const fresh = req.query.fresh === '1' || req.query.fresh === 'true';
      const data = await getInternetSection(section, { offset, fresh });
      return res.json(data);
    }

    if (method === 'GET' && path === '/api/internet/search') {
      const q = String(req.query.q || '').trim();
      const offset = Number(req.query.offset || 0);
      const limit = Number(req.query.limit || 16);
      const data = await searchInternet(q, { offset, limit });
      return res.json(data);
    }

    if (method === 'GET' && path === '/api/internet/onthisday') {
      const data = await getOnThisDay();
      return res.json(data);
    }

    if (method === 'GET' && path === '/api/daily/questions') {
      const day = String(req.query.day || todayUtcKey());
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isValidDailyDay(day)) return fail(res, 400, 'The news challenge is available for today only.');
      if (dailyNewsCache.day === day && Date.now() - dailyNewsCache.fetchedAt < 30 * 60 * 1000) {
        return res.json({ day, questions: dailyNewsCache.questions, sources: dailyNewsCache.sources, cached: true });
      }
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
          const response = await fetch(url, { headers: { 'User-Agent': 'QZ-Daily-Quiz/2.0' }, signal: AbortSignal.timeout(7000) });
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
      if (headlines.length < 20) return fail(res, 503, 'Could not collect enough current news headlines. Please try again shortly.');
      let seed = Number(day.replaceAll('-', '')) >>> 0;
      const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      for (let i = headlines.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [headlines[i], headlines[j]] = [headlines[j], headlines[i]]; }
      const questions = [];
      for (let i = 0; i < 10; i++) {
        const group = headlines.slice(i * 4, i * 4 + 4);
        const correct = Math.floor(random() * 4);
        const target = group[correct];
        questions.push({ q: 'Which of these headlines appeared in today’s online news?', a: group.map(item => item.title), correct, why: 'Source: Google News. Read the report: ' + target.link, source: target.link });
      }
      dailyNewsCache = { day, fetchedAt: Date.now(), questions, sources: [...new Set(questions.map(q => q.source))] };
      return res.json({ day, questions, sources: dailyNewsCache.sources, cached: false });
    }

    if (method === 'GET' && path === '/api/daily/leaderboard') {
      const day = String(req.query.day || todayUtcKey());
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail(res, 400, 'Invalid challenge date.');
      let entries;
      if (pool) {
        const result = await pool.query('SELECT name, score, updated_at FROM qz_daily_scores WHERE day=$1 ORDER BY score DESC, updated_at ASC LIMIT 50', [day]);
        entries = result.rows.map(r => ({ name: r.name, score: Number(r.score), updated_at: Number(r.updated_at) }));
      } else {
        entries = [...memoryDailyScores.values()].filter(x => x.day === day).sort((a, b) => b.score - a.score || a.updated_at - b.updated_at).slice(0, 50);
      }
      return res.json({ day, entries });
    }

    if (method === 'POST' && path === '/api/daily/score') {
      const day = String(req.body?.day || '');
      const player_id = String(req.body?.player_id || '').trim().slice(0, 100);
      const name = cleanName(req.body?.name).slice(0, 18);
      const score = Number(req.body?.score);
      const maxScore = Number(req.body?.max_score || 20);
      const cap = Number.isInteger(maxScore) && maxScore >= 1 && maxScore <= 20 ? maxScore : 20;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isValidDailyDay(day)) return fail(res, 400, 'Scores can only be submitted for today’s challenge.');
      if (!player_id || !name || !Number.isInteger(score) || score < 0 || score > cap) return fail(res, 400, 'Enter a leaderboard name and a valid score.');
      const updated_at = Date.now();
      let best_score = score;
      if (pool) {
        const result = await pool.query('INSERT INTO qz_daily_scores(day, player_id, name, score, updated_at) VALUES($1,$2,$3,$4,$5) ON CONFLICT(day,player_id) DO UPDATE SET name=EXCLUDED.name, score=GREATEST(qz_daily_scores.score,EXCLUDED.score), updated_at=CASE WHEN EXCLUDED.score > qz_daily_scores.score THEN EXCLUDED.updated_at ELSE qz_daily_scores.updated_at END RETURNING score', [day, player_id, name, score, updated_at]);
        best_score = Number(result.rows[0].score);
      } else {
        const key = day + ':' + player_id;
        const prior = memoryDailyScores.get(key);
        best_score = Math.max(prior?.score || 0, score);
        memoryDailyScores.set(key, { day, player_id, name, score: best_score, updated_at: prior && prior.score >= score ? prior.updated_at : updated_at });
      }
      return res.json({ ok: true, best_score });
    }

    if (method === 'GET' && path.startsWith('/api/rooms/')) {
      const id = decodeURIComponent(path.slice('/api/rooms/'.length));
      const room = await getRoom(id);
      const hostKey = typeof req.query.host_key === 'string' ? req.query.host_key : '';
      const isHost = !!(room && hostKey && room.host_key && hostKey === room.host_key);
      return room ? res.json(roomResponse(room, { isHost })) : fail(res, 404, 'Room not found.');
    }

    if (method === 'POST' && path === '/api/rooms') {
      const host = cleanName(req.body?.host_name);
      const questions = Array.isArray(req.body?.questions) ? req.body.questions.slice(0, 25) : [];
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
      for (let attempt = 0; attempt < 12 && existing.some(r => r.code === code && r.status !== 'finished'); attempt++) code = codeFor();
      const host_key = 'hk_' + randomUUID().replaceAll('-', '');
      const room = {
        id: randomUUID(),
        code,
        host_name: host,
        host_key,
        status: 'lobby',
        current_index: 0,
        questions,
        players: [],
        answers: {},
        question_started_at: 0,
        created_at: Date.now()
      };
      await saveRoom(room);
      return res.json(roomResponse(room, { isHost: true }));
    }

    if (method === 'POST' && path === '/api/rooms/join') {
      const code = String(req.body?.code || '').trim();
      const name = cleanName(req.body?.name);
      const avatar = cleanAvatar(req.body?.avatar);
      if (!/^\d{6}$/.test(code) || !name) return fail(res, 400, 'Enter a valid PIN and player name.');
      const room = (await allRooms()).find(r => r.code === code && r.status === 'lobby');
      if (!room) return fail(res, 404, 'That PIN is invalid or the game has already started.');
      if (room.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return fail(res, 409, 'That name is already taken in this room.');
      const player = { id: 'p_' + randomUUID().replaceAll('-', '').slice(0, 12), room_id: room.id, name, avatar, score: 0, joined_at: Date.now() };
      room.players.push(player);
      await saveRoom(room);
      return res.json({ room: sanitizeRoom(room, { isHost: false }), player });
    }

    const match = path.match(/^\/api\/rooms\/([^/]+)\/(start|answer|advance)$/);
    if (method === 'POST' && match) {
      const room = await getRoom(decodeURIComponent(match[1]));
      if (!room) return fail(res, 404, 'Room not found.');
      const action = match[2];
      if (action === 'start') {
        if (!isAuthorizedHost(room, req.body)) return fail(res, 403, 'Only the host can start this game.');
        if (room.status !== 'lobby') return fail(res, 409, 'This game has already started.');
        if (!room.players.length) return fail(res, 400, 'At least one player must join first.');
        room.status = 'question';
        room.current_index = 0;
        room.answers = {};
        room.question_started_at = Date.now();
      } else if (action === 'answer') {
        const playerId = String(req.body?.player_id || '');
        const answer = Number(req.body?.answer);
        const player = room.players.find(p => p.id === playerId);
        const question = room.questions[room.current_index];
        if (!player || !Number.isInteger(answer) || answer < 0 || answer > 3) return fail(res, 400, 'Invalid player or answer.');
        if (room.status !== 'question' || !question) return fail(res, 409, 'This question is not accepting answers.');
        if (Date.now() > room.question_started_at + question.seconds * 1000) return fail(res, 409, 'Time is up.');
        if (room.answers[playerId] !== undefined) return fail(res, 409, 'Your answer is already locked.');
        const correct = answer === question.answer;
        const elapsed = Date.now() - room.question_started_at;
        const speedBonus = correct ? Math.max(0, Math.round((1 - elapsed / (question.seconds * 1000)) * 500)) : 0;
        const multiplier = room.current_index === room.questions.length - 1 ? 2 : 1;
        room.answers[playerId] = answer;
        room.players = room.players.map(p => p.id === playerId
          ? {
              ...p,
              score: p.score + (correct ? (1000 + speedBonus) * multiplier : 0),
              last_answer: answer,
              last_correct: correct,
              answered: true
            }
          : p);
      } else {
        if (!isAuthorizedHost(room, req.body)) return fail(res, 403, 'Only the host can advance the game.');
        if (room.status === 'lobby' || room.status === 'finished') return fail(res, 409, 'The game cannot advance from this state.');
        if (room.status === 'question') {
          room.status = 'results';
          room.last_question_correct = room.questions[room.current_index].answer;
        } else if (room.current_index >= room.questions.length - 1) {
          room.status = 'finished';
        } else {
          room.status = 'question';
          room.current_index += 1;
          room.answers = {};
          room.question_started_at = Date.now();
          room.players = room.players.map(p => ({ ...p, answered: false, last_answer: undefined, last_correct: undefined }));
        }
      }
      await saveRoom(room);
      return res.json(roomResponse(room, { isHost: isAuthorizedHost(room, req.body) }));
    }

    if (method === 'POST' && path === '/api/subscriptions') {
      const { entity_type, entity_id, connection_id } = req.body || {};
      if (!entity_type || !entity_id || !connection_id) return fail(res, 400, 'entity_type, entity_id and connection_id are required.');
      if (entity_type === 'room') {
        if (!subscriptions.has(entity_id)) subscriptions.set(entity_id, new Set());
        subscriptions.get(entity_id).add(connection_id);
      }
      return res.json({ ok: true });
    }

    if (method === 'POST' && path === '/api/subscriptions/remove') {
      const { entity_id, connection_id } = req.body || {};
      subscriptions.get(entity_id)?.delete(connection_id);
      return res.json({ ok: true });
    }

    return fail(res, 404, 'Route not found.');
  } catch (error) {
    console.error(error);
    return fail(res, 500, 'Server error. Please try again.');
  }
}

app.use(route);
io.on('connection', socket => {
  socket.on('disconnect', () => {
    for (const ids of subscriptions.values()) ids.delete(socket.id);
  });
});

const port = Number(process.env.PORT || 10000);
if (process.env.QZ_NO_LISTEN !== '1') {
  init().then(() => server.listen(port, '0.0.0.0', () => console.log('QZ API listening on ' + port))).catch(error => {
    console.error('Database initialization failed', error);
    process.exit(1);
  });
}

export { app, server, sanitizeRoom };

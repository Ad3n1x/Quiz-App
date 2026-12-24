import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ws } from './api';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Crown,
  Gamepad2,
  LoaderCircle,
  Plus,
  Radio,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';

type Question = {
  text: string;
  options: string[];
  answer?: number;
  seconds: number;
  explanation?: string;
};

type Player = {
  id: string;
  room_id: string;
  name: string;
  avatar?: string;
  score: number;
  joined_at: number;
  last_answer?: number;
  last_correct?: boolean;
  answered?: boolean;
};

type Room = {
  id: string;
  code: string;
  host_name: string;
  host_key?: string;
  status: 'lobby' | 'question' | 'results' | 'finished';
  current_index: number;
  questions: Question[];
  total_questions?: number;
  players: Player[];
  answers?: Record<string, number>;
  answers_count?: number;
  answered_ids?: string[];
  question_started_at: number;
  created_at: number;
  last_question_correct?: number;
};

type QuizPackMeta = {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  topic: string;
  categoryId?: number;
};

const AVATARS = ['⚡', '🦊', '🦁', '🔥', '🎯', '🚀', '👑', '🎨', '🦉', '🌊'];

// Zero hardcoded default question banks! Every mode fetches fresh questions live from Wikipedia, Open Trivia DB & 250+ countries.
const LIVE_WEB_PACKS: QuizPackMeta[] = [
  { id: 'live-mix', name: 'Surprise Web Mix', emoji: '🌐', desc: 'Fresh live mix pulled from Wikipedia, Open Trivia DB & world facts.', topic: 'mixed' },
  { id: 'science-space', name: 'Science & Space', emoji: '🚀', desc: 'Fresh science, physics & astronomy questions from Open Trivia & Wikipedia.', topic: 'science', categoryId: 17 },
  { id: 'world-countries', name: '250 World Countries', emoji: '🌍', desc: 'Fresh capitals, flags, currencies & nations pulled from REST Countries.', topic: 'countries', categoryId: 22 },
  { id: 'today-history', name: 'Today in History', emoji: '📜', desc: 'Real historical events pulled live from Wikipedia On This Day.', topic: 'history', categoryId: 23 },
  { id: 'tech-ai', name: 'Tech & AI', emoji: '💻', desc: 'Fresh computing, inventions & gadget trivia straight from the web.', topic: 'tech', categoryId: 18 },
  { id: 'nigeria-africa', name: 'Nigeria & Africa', emoji: '🌍', desc: 'Fresh rotating questions on Nigeria & African nations from the web.', topic: 'africa' },
];

function shuffleArr<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function stripWebText(s: string): string {
  return String(s || '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&').trim();
}

async function fetchLiveInternetQuestions(topic: string, count = 5, categoryId?: number, seconds = 20): Promise<Question[]> {
  const out: Question[] = [];
  const cleanFour = (prompt: string, correct: string, wrong: string[], explanation: string) => {
    const opts = shuffleArr([correct, ...wrong.filter(w => w && w.toLowerCase() !== correct.toLowerCase())].slice(0, 4));
    if (opts.length !== 4 || !prompt) return;
    const ans = opts.findIndex(o => o.toLowerCase() === correct.toLowerCase());
    if (ans < 0) return;
    out.push({ text: prompt, options: opts, answer: ans, seconds, explanation });
  };

  const tl = (topic || 'mixed').toLowerCase();

  // 1. Open Trivia DB (22 categories!)
  const fetchOtdb = async () => {
    const allCats = [9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 27, 28, 30];
    const cat = categoryId || (tl.includes('math') ? 19 : tl.includes('tech') || tl.includes('ai') ? 18 : tl.includes('science') || tl.includes('space') ? 17 : tl.includes('hist') ? 23 : tl.includes('countr') || tl.includes('geo') ? 22 : tl.includes('bio') ? 27 : shuffleArr(allCats)[0]);
    const r = await fetch(`https://opentdb.com/api.php?amount=${Math.min(10, count)}&category=${cat}&type=multiple&encode=url3986`);
    const d = await r.json();
    if (d && d.response_code === 0 && Array.isArray(d.results)) {
      d.results.forEach((item: any) => {
        const q = stripWebText(decodeURIComponent(item.question || ''));
        const c = stripWebText(decodeURIComponent(item.correct_answer || ''));
        const w = (item.incorrect_answers || []).map((x: string) => stripWebText(decodeURIComponent(x)));
        cleanFour(q, c, w, `Verified answer: ${c}. Source: Open Trivia DB (${stripWebText(decodeURIComponent(item.category || 'Trivia'))}).`);
      });
    }
  };

  // 2. Wikipedia Live Search + Random articles -> dynamic quiz
  const fetchWiki = async () => {
    const query = tl === 'mixed' ? '' : tl === 'africa' ? 'Nigeria African history geography' : tl === 'countries' ? 'world geography country' : tl === 'history' ? 'world history ancient civilization' : tl === 'science' ? 'physics astronomy space' : tl;
    const url = query
      ? `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=0&gsrlimit=12&prop=extracts&exintro=1&explaintext=1&format=json&origin=*`
      : `https://en.wikipedia.org/w/api.php?action=query&generator=random&grnnamespace=0&grnlimit=12&prop=extracts&exintro=1&explaintext=1&format=json&origin=*`;
    const r = await fetch(url);
    const d = await r.json();
    const pages = d?.query?.pages ? Object.values(d.query.pages) as any[] : [];
    const usable = pages.filter(p => p && p.title && p.extract && p.extract.length >= 75 && p.extract.length <= 360 && p.title.length <= 38 && !/^List of /i.test(p.title) && !/disambiguation/i.test(p.title));
    const picked = shuffleArr(usable);
    for (let i = 0; i < Math.min(6, picked.length - 3); i++) {
      const p = picked[i];
      const sent = (p.extract.match(/^[^.!?]{35,165}[.!?]/) || [p.extract.slice(0, 150)])[0].trim();
      if (!sent.toLowerCase().includes(p.title.toLowerCase())) {
        const wrong = [picked[(i + 1) % picked.length].title, picked[(i + 2) % picked.length].title, picked[(i + 3) % picked.length].title];
        cleanFour(`Which topic matches this real Wikipedia summary: "${sent}"?`, p.title, wrong, p.extract.slice(0, 220) + ' (Source: Wikipedia)');
      }
    }
  };

  // 3. REST Countries (250+ nations!)
  const fetchCountries = async () => {
    const r = await fetch('https://restcountries.com/v3.1/all?fields=name,capital,region,subregion,flag');
    const d = await r.json();
    if (!Array.isArray(d)) return;
    let pool = d.map((c: any) => ({
      name: c?.name?.common || '',
      capital: Array.isArray(c?.capital) ? c.capital[0] : '',
      region: c?.region || 'World',
      flag: c?.flag || '🌍',
    })).filter(c => c.name && c.capital && c.capital.length <= 28);
    if (tl === 'africa') pool = pool.filter(c => c.region === 'Africa');
    const picked = shuffleArr(pool).slice(0, count);
    picked.forEach((c, idx) => {
      if (idx % 2 === 0) {
        const wrong = shuffleArr(pool.filter(x => x.capital !== c.capital && x.name !== c.name)).slice(0, 3).map(x => x.capital);
        cleanFour(`What is the capital city of ${c.name} ${c.flag}?`, c.capital, wrong, `${c.capital} is the capital of ${c.name} (${c.region}).`);
      } else {
        const wrong = shuffleArr(pool.filter(x => x.name !== c.name)).slice(0, 3).map(x => x.name);
        cleanFour(`Which country has ${c.capital} as its capital in ${c.region} (${c.flag})?`, c.name, wrong, `${c.capital} is the capital city of ${c.name}.`);
      }
    });
  };

  // 4. Wikipedia On This Day History Events
  const fetchHistory = async () => {
    const now = new Date();
    const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(now.getUTCDate()).padStart(2, '0');
    const r = await fetch(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`);
    const d = await r.json();
    const evs = (Array.isArray(d?.events) ? d.events : []).filter((e: any) => e && e.year >= 1450 && e.text && e.text.length >= 35 && e.text.length <= 200);
    const years = Array.from(new Set(evs.map((e: any) => e.year))) as number[];
    shuffleArr(evs).slice(0, count).forEach((ev: any) => {
      const wrong = shuffleArr(years.filter(y => y !== ev.year && Math.abs(y - ev.year) >= 3 && Math.abs(y - ev.year) <= 65)).slice(0, 3).map(String);
      cleanFour(`In what year did this happen: "${ev.text.length > 120 ? ev.text.slice(0, 118) + '…' : ev.text}"?`, String(ev.year), wrong, `${ev.text} (${ev.year}) — Wikipedia On This Day.`);
    });
  };

  const tasks: Promise<void>[] = [];
  if (tl === 'countries' || tl === 'africa') tasks.push(fetchCountries().catch(() => {}));
  if (tl === 'history') tasks.push(fetchHistory().catch(() => {}));
  if (tl === 'mixed' || tl === 'africa') tasks.push(fetchWiki().catch(() => {}));
  if (tl === 'countries' || tl === 'history') tasks.push(fetchOtdb().catch(() => {}));
  else tasks.push(fetchOtdb().catch(() => {}));
  if (tl === 'mixed') tasks.push(fetchCountries().catch(() => {}), fetchHistory().catch(() => {}));

  await Promise.all(tasks);
  return shuffleArr(out).slice(0, count);
}

const OPTION_COLORS = ['#d4ff3f', '#38bdf8', '#fbbf24', '#c084fc'];
const SESSION_KEY = 'qz-live-session-v2';

const errText = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Please try again.';

function getSoloHubUrl() {
  if (window.location.pathname.startsWith('/qz-live')) {
    return '../index.html';
  }
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.e2b.app') || host.endsWith('.local')) {
    return '../index.html';
  }
  return 'https://quiz-app-henna-omega.vercel.app/';
}

function loadSavedSession(): { roomId: string; playerId: string; name: string; isHost: boolean; hostKey?: string } | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.roomId === 'string') return parsed;
  } catch {}
  return null;
}

function App() {
  const [view, setView] = useState<'home' | 'host' | 'join' | 'room' | 'party-setup' | 'party-play' | 'solo-arcade'>('home');
  const [room, setRoom] = useState<Room | null>(null);
  const [playerId, setPlayerId] = useState('');
  const [name, setName] = useState(() => {
    try { return localStorage.getItem('qz-live-name') || ''; } catch { return ''; }
  });
  const [avatar, setAvatar] = useState('⚡');
  const [pin, setPin] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [hostKey, setHostKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');
  const [coldStartHint, setColdStartHint] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [clock, setClock] = useState(() => Date.now());
  const [savedSession, setSavedSession] = useState(loadSavedSession);

  // Host question editor (starts empty & loads fresh live web questions on demand!)
  const [customQuestions, setCustomQuestions] = useState<Question[]>(() => {
    try {
      const saved = localStorage.getItem('qz-live-question-draft');
      if (saved) {
        const parsed = JSON.parse(saved) as Question[];
        if (Array.isArray(parsed) && parsed.length > 0 && parsed.length <= 20) return parsed;
      }
    } catch {}
    return [];
  });
  const [selectedPackId, setSelectedPackId] = useState('live-mix');
  const [webTopicInput, setWebTopicInput] = useState('');
  const [webLoading, setWebLoading] = useState(false);

  // Offline Party Pass-and-Play state (2–8 friends sharing 1 device!)
  const [partyPlayers, setPartyPlayers] = useState<{ id: string; name: string; avatar: string; score: number }[]>([
    { id: 'pp1', name: 'Player 1', avatar: '🦊', score: 0 },
    { id: 'pp2', name: 'Player 2', avatar: '🦁', score: 0 },
  ]);
  const [partyDraftName, setPartyDraftName] = useState('');
  const [partyPackId, setPartyPackId] = useState('classics');
  const [partyDeck, setPartyDeck] = useState<Question[]>([]);
  const [partyTurnIdx, setPartyTurnIdx] = useState(0);
  const [partyQIdx, setPartyQIdx] = useState(0);
  const [partyPhase, setPartyPhase] = useState<'pass' | 'answer' | 'reveal' | 'finished'>('pass');
  const [partyChoice, setPartyChoice] = useState<number | null>(null);
  const [partyAward, setPartyAward] = useState(0);

  // Solo Live Arcade state (100% offline Kahoot-style timed arcade!)
  const [arcadePackId, setArcadePackId] = useState('classics');
  const [arcadeDeck, setArcadeDeck] = useState<Question[]>([]);
  const [arcadeQIdx, setArcadeQIdx] = useState(0);
  const [arcadeScore, setArcadeScore] = useState(0);
  const [arcadeStreak, setArcadeStreak] = useState(0);
  const [arcadeBestStreak, setArcadeBestStreak] = useState(0);
  const [arcadeCorrect, setArcadeCorrect] = useState(0);
  const [arcadeSelected, setArcadeSelected] = useState<number | null>(null);
  const [arcadeRevealed, setArcadeRevealed] = useState(false);
  const [arcadeFinished, setArcadeFinished] = useState(false);
  const [arcadeQStart, setArcadeQStart] = useState(() => Date.now());
  const [arcadeQSeconds, setArcadeQSeconds] = useState(15);

  const connRef = useRef<ReturnType<typeof ws.connect> | null>(null);
  const roomRef = useRef<Room | null>(null);
  const isHostRef = useRef(false);
  const hostKeyRef = useRef('');

  useEffect(() => { roomRef.current = room; }, [room]);
  useEffect(() => { isHostRef.current = isHost; }, [isHost]);
  useEffect(() => { hostKeyRef.current = hostKey; }, [hostKey]);

  useEffect(() => {
    try { localStorage.setItem('qz-live-question-draft', JSON.stringify(customQuestions)); } catch {}
  }, [customQuestions]);

  useEffect(() => {
    const t = window.setInterval(() => setClock(Date.now()), 200);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invitePin = params.get('pin');
    if (invitePin && /^\d{6}$/.test(invitePin)) {
      setPin(invitePin);
      setView('join');
      return;
    }
    // Deep links from the Quiz Hub: /?mode=host lands on Host setup,
    // /?mode=join lands straight on the 6-digit Game PIN screen.
    const mode = (params.get('mode') || '').toLowerCase();
    if (mode === 'host') setView('host');
    else if (mode === 'join') setView('join');
    else if (mode === 'party') setView('party-setup');
    else if (mode === 'arcade') setView('solo-arcade');
  }, []);

  useEffect(() => {
    if (!room || !isHost || room.status !== 'question') return;
    const q = room.questions[room.current_index];
    if (!q) return;
    const remainingMs = Math.max(0, q.seconds * 1000 - (Date.now() - room.question_started_at));
    const timer = window.setTimeout(() => {
      api
        .post('/api/rooms/' + room.id + '/advance', { host_name: name, host_key: hostKey })
        .then(res => setRoom(res.data.room))
        .catch(e => setErrorMsg(errText(e)));
    }, remainingMs + 150);
    return () => window.clearTimeout(timer);
  }, [room, isHost, name, hostKey]);

  const connectRoom = useCallback(async (r: Room) => {
    if (!connRef.current) {
      const conn = ws.connect();
      connRef.current = conn;
      conn.onMessage((msg: any) => {
        if (msg?.type !== 'entity.update' || msg?.payload?.entity_type !== 'room') return;
        const update = msg.payload.data as Room;
        if (roomRef.current?.id === update.id) {
          // Preserve host_key locally since server broadcasts public room without host_key
          setRoom(prev => ({ ...update, host_key: prev?.host_key || hostKeyRef.current }));
        }
      });
      conn.onError(() => {
        setErrorMsg('Live connection interrupted. Your screen will reconnect automatically, or tap Rejoin.');
      });
      await conn.ready;
    }
    const connection_id = connRef.current?.connectionId;
    if (connection_id) {
      await api.post('/api/subscriptions', {
        entity_type: 'room',
        entity_id: r.id,
        connection_id,
      });
    }
  }, []);

  useEffect(() => () => { connRef.current?.disconnect(); }, []);

  const run = async (fn: () => Promise<void>, showColdHint = false) => {
    setBusy(true);
    setErrorMsg('');
    setNotice('');
    let coldTimer: number | undefined;
    if (showColdHint) {
      coldTimer = window.setTimeout(() => setColdStartHint(true), 3500);
    }
    try {
      await fn();
    } catch (e) {
      setErrorMsg(errText(e));
    } finally {
      if (coldTimer) window.clearTimeout(coldTimer);
      setColdStartHint(false);
      setBusy(false);
    }
  };

  const persistName = (n: string) => {
    setName(n);
    try { localStorage.setItem('qz-live-name', n); } catch {}
  };

  const hostGame = () =>
    run(async () => {
      if (!name.trim()) throw new Error('Enter your host name first so players know who invited them.');
      let qsToSend = customQuestions;
      if (!qsToSend.length) {
        const packMeta = LIVE_WEB_PACKS.find(p => p.id === selectedPackId) || LIVE_WEB_PACKS[0];
        setNotice('🌐 Fetching fresh live internet questions for your room…');
        qsToSend = await fetchLiveInternetQuestions(packMeta.topic, 8, packMeta.categoryId, 20);
        if (!qsToSend.length) {
          throw new Error('Pick a live web pack above or add at least 1 question below to start your room.');
        }
        setCustomQuestions(qsToSend);
      }
      if (qsToSend.length > 20) throw new Error('Keep each game to 20 questions or fewer.');
      if (qsToSend.some(q => !q.text.trim() || q.options.length !== 4 || q.options.some(o => !o.trim()))) {
        throw new Error('Every question needs a prompt and four non-empty options.');
      }
      const res = await api.post('/api/rooms', {
        host_name: name.trim(),
        questions: qsToSend,
      });
      const r = res.data.room as Room;
      const hk = r.host_key || '';
      setRoom(r);
      setIsHost(true);
      setHostKey(hk);
      setPlayerId('');
      setView('room');
      const sess = { roomId: r.id, playerId: '', name: name.trim(), isHost: true, hostKey: hk };
      try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch {}
      setSavedSession(sess);
      await connectRoom(r);
      setNotice('Room created! Share the 6-digit PIN so friends can join.');
    }, true);

  const joinGame = () =>
    run(async () => {
      if (!name.trim() || !/^\d{6}$/.test(pin.trim())) throw new Error('Enter your name and a 6-digit game PIN.');
      const res = await api.post('/api/rooms/join', {
        code: pin.trim(),
        name: name.trim(),
        avatar,
      });
      const r = res.data.room as Room;
      setRoom(r);
      setPlayerId(res.data.player.id);
      setIsHost(false);
      setHostKey('');
      setView('room');
      const sess = { roomId: r.id, playerId: res.data.player.id, name: name.trim(), isHost: false };
      try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch {}
      setSavedSession(sess);
      await connectRoom(r);
      setNotice('You’re in! Keep this tab open while the host runs the quiz.');
    }, true);

  const resumeSession = () => {
    if (!savedSession) return;
    run(async () => {
      const q = savedSession.hostKey ? '?host_key=' + encodeURIComponent(savedSession.hostKey) : '';
      const res = await api.get('/api/rooms/' + encodeURIComponent(savedSession.roomId) + q);
      const r = res.data.room as Room;
      if (r.status === 'finished') {
        setRoom(r);
        setIsHost(savedSession.isHost);
        setHostKey(savedSession.hostKey || '');
        setPlayerId(savedSession.playerId);
        setView('room');
        return;
      }
      setRoom(r);
      setIsHost(savedSession.isHost);
      setHostKey(savedSession.hostKey || r.host_key || '');
      setPlayerId(savedSession.playerId);
      setName(savedSession.name);
      setView('room');
      await connectRoom(r);
      setNotice('Reconnected to room #' + r.code + '!');
    }, true);
  };

  const addDemoBot = () => {
    if (!room) return;
    run(async () => {
      const botNames = ['QuizBot 🤖', 'LagosLightning ⚡', 'BrainyFox 🦊', 'AceRunner 🎯'];
      const existingNames = new Set(room.players.map(p => p.name.toLowerCase()));
      const pick = botNames.find(b => !existingNames.has(b.toLowerCase())) || ('Player ' + (room.players.length + 1));
      const res = await api.post('/api/rooms/join', {
        code: room.code,
        name: pick,
        avatar: AVATARS[(room.players.length + 1) % AVATARS.length],
      });
      setRoom(prev => prev ? { ...res.data.room, host_key: prev.host_key } : res.data.room);
      setNotice('Added practice player ' + pick + ' to lobby!');
    });
  };

  const start = () =>
    room &&
    run(async () => {
      const res = await api.post('/api/rooms/' + room.id + '/start', {
        host_name: name,
        host_key: hostKey,
      });
      setRoom(prev => ({ ...res.data.room, host_key: prev?.host_key || hostKey }));
    });

  const answer = (idx: number) =>
    room &&
    playerId &&
    selected === null &&
    run(async () => {
      setSelected(idx);
      const res = await api.post('/api/rooms/' + room.id + '/answer', {
        player_id: playerId,
        answer: idx,
      });
      setRoom(res.data.room);
    });

  const next = () =>
    room &&
    run(async () => {
      const res = await api.post('/api/rooms/' + room.id + '/advance', {
        host_name: name,
        host_key: hostKey,
      });
      setRoom(prev => ({ ...res.data.room, host_key: prev?.host_key || hostKey }));
    });

  const resetHome = () => {
    setView('home');
    setRoom(null);
    setPlayerId('');
    setIsHost(false);
    setHostKey('');
    setSelected(null);
    setErrorMsg('');
    setNotice('');
    try { localStorage.removeItem(SESSION_KEY); } catch {}
    setSavedSession(null);
  };

  useEffect(() => {
    setSelected(null);
  }, [room?.current_index, room?.status]);

  const current = room?.questions[room.current_index];
  const leaderboard = [...(room?.players || [])].sort((a, b) => b.score - a.score || a.joined_at - b.joined_at);
  const answeredCount = room?.answers_count ?? Object.keys(room?.answers || {}).length;
  const remaining =
    current && room?.status === 'question'
      ? Math.max(0, Math.ceil((current.seconds * 1000 - (clock - room.question_started_at)) / 1000))
      : 0;

  const copyPin = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setNotice('PIN copied! Send it to your friends.');
    } catch {
      setNotice('Game PIN: ' + room.code);
    }
  };

  const copyInviteLink = async () => {
    if (!room) return;
    const invite = new URL(window.location.href);
    invite.searchParams.set('pin', room.code);
    try {
      await navigator.clipboard.writeText(invite.toString());
      setNotice('Invite link copied — friends can tap to join instantly!');
    } catch {
      setNotice('Share this link (PIN ' + room.code + '): ' + invite.toString());
    }
  };

  // --- Offline Party Pass-and-Play helpers ---
  async function startPartyMatch() {
    const valid = partyPlayers.filter(p => p.name.trim());
    if (valid.length < 2) {
      setErrorMsg('Add at least 2 players for Pass-and-Play Party Mode.');
      return;
    }
    const packMeta = LIVE_WEB_PACKS.find(p => p.id === partyPackId) || LIVE_WEB_PACKS[0];
    setBusy(true);
    setErrorMsg('');
    try {
      const liveQs = await fetchLiveInternetQuestions(packMeta.topic, Math.max(5, valid.length * 2), packMeta.categoryId, 15);
      if (liveQs.length < 3) {
        setErrorMsg('Couldn’t reach live web feeds right now. Check your internet connection and try again!');
        return;
      }
      const reset = valid.map(p => ({ ...p, name: p.name.trim(), score: 0 }));
      setPartyPlayers(reset);
      setPartyDeck(liveQs);
      setPartyTurnIdx(0);
      setPartyQIdx(0);
      setPartyChoice(null);
      setPartyAward(0);
      setPartyPhase('pass');
      setView('party-play');
    } finally {
      setBusy(false);
    }
  }

  function submitPartyAnswer(optIdx: number) {
    const q = partyDeck[partyQIdx];
    if (!q || partyChoice !== null) return;
    const isClutch = partyQIdx === partyDeck.length - 1;
    const mult = isClutch ? 2 : 1;
    const correct = optIdx === q.answer;
    const pts = correct ? 1000 * mult : 0;
    setPartyChoice(optIdx);
    setPartyAward(pts);
    if (pts > 0) {
      setPartyPlayers(prev => prev.map((p, i) => (i === partyTurnIdx ? { ...p, score: p.score + pts } : p)));
    }
    setPartyPhase('reveal');
  }

  function advancePartyTurn() {
    const nextPlayer = partyTurnIdx + 1;
    if (nextPlayer < partyPlayers.length) {
      setPartyTurnIdx(nextPlayer);
      setPartyQIdx(partyQIdx);
      setPartyChoice(null);
      setPartyAward(0);
      setPartyPhase('pass');
    } else if (partyQIdx + 1 < partyDeck.length) {
      setPartyTurnIdx(0);
      setPartyQIdx(partyQIdx + 1);
      setPartyChoice(null);
      setPartyAward(0);
      setPartyPhase('pass');
    } else {
      setPartyPhase('finished');
    }
  }

  // --- Solo Live Arcade helpers (100% Fresh Live Internet Questions!) ---
  const [arcadeLoading, setArcadeLoading] = useState(false);
  async function startSoloArcade(packId = arcadePackId) {
    const packMeta = LIVE_WEB_PACKS.find(p => p.id === packId) || LIVE_WEB_PACKS[0];
    setArcadePackId(packId);
    setArcadeLoading(true);
    setErrorMsg('');
    try {
      const liveQs = await fetchLiveInternetQuestions(packMeta.topic, 5, packMeta.categoryId, 15);
      if (!liveQs.length) {
        setErrorMsg('Couldn’t reach the live internet feeds right now. Check your connection and try again!');
        return;
      }
      setArcadeDeck(liveQs);
      setArcadeQIdx(0);
      setArcadeScore(0);
      setArcadeStreak(0);
      setArcadeBestStreak(0);
      setArcadeCorrect(0);
      setArcadeSelected(null);
      setArcadeRevealed(false);
      setArcadeFinished(false);
      setArcadeQStart(Date.now());
      setArcadeQSeconds(liveQs[0]?.seconds || 15);
      setView('solo-arcade');
    } finally {
      setArcadeLoading(false);
    }
  }

  function submitArcadeAnswer(optIdx: number) {
    const q = arcadeDeck[arcadeQIdx];
    if (!q || arcadeRevealed) return;
    const isClutch = arcadeQIdx === arcadeDeck.length - 1;
    const mult = isClutch ? 2 : 1;
    const elapsed = Math.max(0, Date.now() - arcadeQStart);
    const limitMs = arcadeQSeconds * 1000;
    const correct = optIdx === q.answer;
    let gained = 0;
    if (correct) {
      const speedBonus = Math.max(0, Math.round((1 - Math.min(1, elapsed / limitMs)) * 500));
      const nextStreak = arcadeStreak + 1;
      const streakBonus = Math.min(400, (nextStreak - 1) * 100);
      gained = (1000 + speedBonus + streakBonus) * mult;
      setArcadeScore(s => s + gained);
      setArcadeStreak(nextStreak);
      setArcadeBestStreak(b => Math.max(b, nextStreak));
      setArcadeCorrect(c => c + 1);
    } else {
      setArcadeStreak(0);
    }
    setArcadeSelected(optIdx);
    setArcadeRevealed(true);
  }

  // Keyboard A–D / 1–4 support for live room player & solo arcade
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toUpperCase();
      let idx = -1;
      if (k === 'A' || k === '1') idx = 0;
      else if (k === 'B' || k === '2') idx = 1;
      else if (k === 'C' || k === '3') idx = 2;
      else if (k === 'D' || k === '4') idx = 3;
      if (idx < 0) return;
      if (view === 'room' && room?.status === 'question' && playerId && selected === null && current) {
        if (idx < current.options.length) answer(idx);
      } else if (view === 'solo-arcade' && !arcadeFinished && !arcadeRevealed && arcadeDeck[arcadeQIdx]) {
        if (idx < arcadeDeck[arcadeQIdx].options.length) submitArcadeAnswer(idx);
      } else if (view === 'party-play' && partyPhase === 'answer' && partyDeck[partyQIdx]) {
        if (idx < partyDeck[partyQIdx].options.length) submitPartyAnswer(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Solo arcade countdown
  const arcadeCurrent = arcadeDeck[arcadeQIdx];
  const arcadeTimeLeft =
    arcadeCurrent && !arcadeRevealed && !arcadeFinished
      ? Math.max(0, Math.ceil((arcadeQSeconds * 1000 - (clock - arcadeQStart)) / 1000))
      : 0;

  useEffect(() => {
    if (view === 'solo-arcade' && !arcadeFinished && !arcadeRevealed && arcadeCurrent && arcadeTimeLeft === 0) {
      setArcadeSelected(-1);
      setArcadeStreak(0);
      setArcadeRevealed(true);
    }
  }, [view, arcadeFinished, arcadeRevealed, arcadeCurrent, arcadeTimeLeft]);

  const soloHubUrl = getSoloHubUrl();

  return (
    <main className="shell">
      <header className="topbar">
        <button className="brand" onClick={resetHome} aria-label="QZ Live Home">
          <span className="brand-mark">⚡</span>
          <span>QZ <span className="brand-tag">LIVE MULTIPLAYER</span></span>
        </button>
        <div className="topbar-actions">
          <a className="solo-link" href={soloHubUrl}>
            🌐 Daily Web &amp; Arenas <ArrowRight size={14} />
          </a>
          <span className="live-pill"><i /> PLAY TOGETHER</span>
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <span className="eyebrow-line" /> GROUP CHAT ENERGY. SCOREBOARD PRESSURE.
        </div>

        {view === 'home' && (
          <>
            <h1>Bring the<br /><em>receipts.</em></h1>
            <p className="intro">
              Settle the group-chat debates with QZ Live. Host real-time PIN rooms, play Offline Pass-and-Play on a single device, or sharpen your reflexes in Solo Live Arcade — every mode features the 2× Clutch Round finale.
            </p>

            {savedSession && (
              <div className="resume-banner">
                <div>
                  <strong>Active live session found!</strong>{' '}
                  <span className="muted">Rejoin room #{savedSession.roomId.slice(0, 6)}… as {savedSession.name}.</span>
                </div>
                <div className="resume-actions">
                  <button className="btn sm" onClick={resumeSession} disabled={busy}>Reconnect →</button>
                  <button className="btn secondary sm" onClick={() => { try { localStorage.removeItem(SESSION_KEY); } catch {} setSavedSession(null); }}>Dismiss</button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="alert error">
                <span>{errorMsg}</span>
                <button className="btn secondary sm" onClick={() => { setErrorMsg(''); setView('party-setup'); }}>Use Offline Party Mode →</button>
              </div>
            )}
            {notice && <div className="alert success">{notice}</div>}

            <div className="home-grid">
              <button className="action-card primary" onClick={() => { setView('host'); setErrorMsg(''); }}>
                <span className="card-icon"><Radio size={22} /></span>
                <span className="card-copy">
                  <span className="card-tag">ONLINE PIN ROOM</span>
                  <strong>Host a live game</strong>
                  <small>Create a 6-digit PIN room with ready quiz packs or your own questions</small>
                </span>
              </button>

              <button className="action-card" onClick={() => { setView('join'); setErrorMsg(''); }}>
                <span className="card-icon blue"><Gamepad2 size={22} /></span>
                <span className="card-copy">
                  <span className="card-tag">JOIN WITH PIN</span>
                  <strong>Join a friend’s room</strong>
                  <small>Enter a 6-digit game PIN, pick an avatar, and race the leaderboard</small>
                </span>
              </button>

              <button className="action-card gold-card" onClick={() => { setView('party-setup'); setErrorMsg(''); }}>
                <span className="card-icon"><Users size={22} /></span>
                <span className="card-copy">
                  <span className="card-tag">100% OFFLINE · 2–8 FRIENDS</span>
                  <strong>Pass &amp; Play Party</strong>
                  <small>One phone or laptop passed around the table with trophy podium</small>
                </span>
              </button>
            </div>

            {/* Solo Live Arcade Quick Launch Strip */}
            <div className="panel" style={{ marginTop: 18, maxWidth: '100%' }}>
              <div className="section-head" style={{ marginBottom: 10 }}>
                <h3><Sparkles size={18} /> Solo Live Arcade — fresh internet questions, instant speed run</h3>
                <span>{arcadeLoading ? 'FETCHING…' : 'LIVE WEB'}</span>
              </div>
              <div className="preset-row">
                {LIVE_WEB_PACKS.map(pack => (
                  <button key={pack.id} disabled={arcadeLoading} className="preset-chip" onClick={() => startSoloArcade(pack.id)}>
                    {pack.emoji} {pack.name} →
                  </button>
                ))}
              </div>
            </div>

            <div className="feature-strip">
              <span><Users size={16} /> Multiplayer &amp; Party Pass-and-Play</span>
              <span><Zap size={16} /> Final Clutch Round: 2× points</span>
              <span><Trophy size={16} /> Top-3 trophy podium &amp; instant rematch</span>
            </div>
          </>
        )}

        {coldStartHint && (
          <div className="alert info">
            <span><LoaderCircle size={16} className="spin" style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} /> Waking up the live server — free cloud instances can take ~15–20s to respond on the first request.</span>
          </div>
        )}

        {errorMsg && view !== 'home' && <div className="alert error">{errorMsg}</div>}
        {notice && view !== 'home' && <div className="alert success">{notice}</div>}

        {/* --- HOST SETUP --- */}
        {view === 'host' && (
          <div className="panel">
            <button className="back" onClick={resetHome}><ArrowLeft size={16} /> Back</button>
            <h2>Host a live quiz room</h2>
            <p className="panel-sub">Pick a host name, load a ready quiz pack (or write your own), and share the 6-digit PIN.</p>

            <label className="field-label">HOST NAME</label>
            <input value={name} maxLength={24} onChange={e => persistName(e.target.value)} placeholder="e.g. Quiz Master" />

            <label className="field-label" style={{ marginTop: 16 }}>QUICK-LOAD READY QUIZ PACKS</label>
            <div className="preset-row">
              <button
                type="button"
                className={'preset-chip' + (selectedPackId === 'daily-web' ? ' active' : '')}
                onClick={async () => {
                  setNotice('Fetching today’s fresh internet-generated quiz pack…');
                  try {
                    let qs: Question[] = [];
                    for (const url of ['./api/daily-quiz?topic=mixed&count=10', '../data/daily-quiz-pack.json']) {
                      try {
                        const r = await fetch(url);
                        if (!r.ok) continue;
                        const d = await r.json();
                        const list = d?.questions || d?.mixed?.questions || [];
                        if (Array.isArray(list) && list.length >= 4) {
                          qs = list.slice(0, 10).map((item: { q?: string; text?: string; a?: string[]; options?: string[]; correct?: number; answer?: number; why?: string; explanation?: string }) => ({
                            text: item.q || item.text || 'Web Question',
                            options: (item.a || item.options || []).slice(0, 4),
                            answer: Number.isInteger(item.correct) ? Number(item.correct) : Number(item.answer || 0),
                            seconds: 25,
                            explanation: item.why || item.explanation || ''
                          }));
                          break;
                        }
                      } catch {}
                    }
                    if (qs.length) {
                      setSelectedPackId('daily-web');
                      setCustomQuestions(qs);
                      setNotice('🌐 Loaded Today’s Fresh Web Quiz Pack (' + qs.length + ' explained questions)!');
                      return;
                    }
                    const liveQs = await fetchLiveInternetQuestions('mixed', 10, undefined, 25);
                    if (liveQs.length) {
                      setSelectedPackId('daily-web');
                      setCustomQuestions(liveQs);
                      setNotice('🌐 Loaded ' + liveQs.length + ' fresh internet questions!');
                    }
                  } catch {
                    setNotice('Couldn’t reach live web feeds right now — check connection or enter your own questions below.');
                  }
                }}
              >
                🌐 Today’s Web Quiz
              </button>
              {LIVE_WEB_PACKS.map(pack => (
                <button
                  key={pack.id}
                  type="button"
                  disabled={webLoading}
                  className={'preset-chip' + (selectedPackId === pack.id ? ' active' : '')}
                  onClick={async () => {
                    setWebLoading(true);
                    setSelectedPackId(pack.id);
                    setNotice('🌐 Pulling fresh ' + pack.name + ' questions from the internet…');
                    try {
                      const qs = await fetchLiveInternetQuestions(pack.topic, 8, pack.categoryId, 25);
                      if (qs.length) {
                        setCustomQuestions(qs);
                        setNotice('🌐 Loaded ' + qs.length + ' fresh ' + pack.name + ' questions from the web!');
                      } else {
                        setNotice('Couldn’t reach live web feeds right now — check your internet connection.');
                      }
                    } finally {
                      setWebLoading(false);
                    }
                  }}
                >
                  {pack.emoji} {pack.name}
                </button>
              ))}
            </div>

            <div style={{ marginTop: 12, padding: 12, borderRadius: 12, border: '1px solid var(--line, #272c3d)', background: 'rgba(255,255,255,0.03)' }}>
              <label className="field-label" style={{ marginTop: 0 }}>🌐 OR GENERATE A LIVE INTERNET QUIZ FOR ANY SUBJECT / TOPIC</label>
              <div className="web-fetch-row">
                <input
                  value={webTopicInput}
                  onChange={e => setWebTopicInput(e.target.value)}
                  placeholder="e.g. Physics, Chemistry, Nigeria, Space, Biology, AI..."
                />
                <button
                  type="button"
                  className="btn sm"
                  disabled={webLoading}
                  onClick={async () => {
                    const raw = webTopicInput.trim() || 'Science';
                    setWebLoading(true);
                    setNotice('Fetching live internet quiz for "' + raw + '"…');
                    try {
                      const low = raw.toLowerCase();
                      const secKey = ['math', 'physics', 'chemistry', 'general', 'biology', 'tech'].find(k => low.includes(k)) || 'general';
                      let qs: Question[] = [];
                      for (const url of ['./api/internet/section?section=' + encodeURIComponent(secKey) + '&fresh=1', '../data/internet-feed.json']) {
                        try {
                          const r = await fetch(url);
                          if (!r.ok) continue;
                          const d = await r.json();
                          const rawQs = d?.quizQuestions || d?.questions || d?.sections?.[secKey]?.quizQuestions || d?.sections?.[secKey]?.questions || [];
                          if (Array.isArray(rawQs) && rawQs.length >= 4) {
                            qs = rawQs.slice(0, 10).map((item: any) => ({
                              text: item.q || item.text || raw + ' Question',
                              options: (item.a || item.options || []).slice(0, 4),
                              answer: Number.isInteger(item.correct) ? Number(item.correct) : Number(item.answer || 0),
                              seconds: 25,
                              explanation: item.why || item.explanation || ''
                            }));
                            break;
                          }
                        } catch {}
                      }
                      if (qs.length) {
                        setSelectedPackId('web-' + secKey);
                        setCustomQuestions(qs);
                        setNotice('🌐 Loaded live ' + raw + ' internet quiz (' + qs.length + ' explained questions)!');
                      } else {
                        setNotice('Connect to the internet and tap again — every quiz is pulled live from Wikipedia, Open Trivia, NASA & open web APIs.');
                      }
                    } finally {
                      setWebLoading(false);
                    }
                  }}
                >
                  {webLoading ? 'Fetching…' : '🌐 Fetch Web Pack'}
                </button>
              </div>
              <div className="preset-row" style={{ marginTop: 8 }}>
                {['math', 'physics', 'chemistry', 'biology', 'tech', 'general'].map(sec => (
                  <button
                    key={sec}
                    type="button"
                    className="preset-chip"
                    onClick={async () => {
                      setWebTopicInput(sec);
                      setWebLoading(true);
                      setNotice('Fetching live ' + sec + ' internet quiz…');
                      try {
                        let qs: Question[] = [];
                        for (const url of ['./api/internet/section?section=' + sec + '&fresh=1', '../data/internet-feed.json']) {
                          try {
                            const r = await fetch(url);
                            if (!r.ok) continue;
                            const d = await r.json();
                            const rawQs = d?.quizQuestions || d?.questions || d?.sections?.[sec]?.quizQuestions || d?.sections?.[sec]?.questions || [];
                            if (Array.isArray(rawQs) && rawQs.length >= 4) {
                              qs = rawQs.slice(0, 10).map((item: any) => ({
                                text: item.q || item.text || sec + ' Question',
                                options: (item.a || item.options || []).slice(0, 4),
                                answer: Number.isInteger(item.correct) ? Number(item.correct) : Number(item.answer || 0),
                                seconds: 25,
                                explanation: item.why || item.explanation || ''
                              }));
                              break;
                            }
                          } catch {}
                        }
                      if (qs.length) {
                        setSelectedPackId('web-' + sec);
                        setCustomQuestions(qs);
                        setNotice('🌐 Loaded live ' + sec.toUpperCase() + ' internet pack (' + qs.length + ' explained Qs)!');
                      } else {
                        const directQs = await fetchLiveInternetQuestions(sec, 8, undefined, 25);
                        if (directQs.length) {
                          setSelectedPackId('web-' + sec);
                          setCustomQuestions(directQs);
                          setNotice('🌐 Loaded ' + directQs.length + ' fresh ' + sec.toUpperCase() + ' questions straight from the web!');
                        } else {
                          setNotice('Couldn’t reach live web feeds right now — try again in a moment.');
                        }
                      }
                      } finally {
                        setWebLoading(false);
                      }
                    }}
                  >
                    🌐 {sec.charAt(0).toUpperCase() + sec.slice(1)} Web
                  </button>
                ))}
              </div>
            </div>

            <div className="question-editor">
              <div className="editor-head">
                <strong>Question set</strong>
                <span>{customQuestions.length} / 20 questions</span>
              </div>
              <div className="editor-tools">
                <span>Anti-cheat enabled: answers stay hidden until each round finishes.</span>
                <button className="text-button" disabled={webLoading} onClick={async () => {
                  setWebLoading(true);
                  try {
                    const qs = await fetchLiveInternetQuestions('mixed', 8, undefined, 20);
                    if (qs.length) {
                      setSelectedPackId('live-mix');
                      setCustomQuestions(qs);
                      setNotice('🌐 Refreshed with ' + qs.length + ' brand-new web questions!');
                    }
                  } finally {
                    setWebLoading(false);
                  }
                }}>↻ Load fresh web pack</button>
              </div>
              {customQuestions.map((q, i) => (
                <details key={i} className="edit-question">
                  <summary>Q{i + 1}. {q.text}</summary>
                  <div className="edit-fields">
                    <input
                      value={q.text}
                      aria-label={'Question ' + (i + 1)}
                      onChange={e => setCustomQuestions(old => old.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                    />
                    {q.options.map((o, j) => (
                      <div className="option-edit" key={j}>
                        <span>{String.fromCharCode(65 + j)}</span>
                        <input
                          value={o}
                          aria-label={'Question ' + (i + 1) + ' option ' + (j + 1)}
                          onChange={e =>
                            setCustomQuestions(old =>
                              old.map((x, k) => (k === i ? { ...x, options: x.options.map((v, l) => (l === j ? e.target.value : v)) } : x))
                            )
                          }
                        />
                        <label className="correct">
                          <input
                            type="radio"
                            checked={q.answer === j}
                            onChange={() => setCustomQuestions(old => old.map((x, k) => (k === i ? { ...x, answer: j } : x)))}
                          /> Correct
                        </label>
                      </div>
                    ))}
                  </div>
                  <div className="question-tools">
                    <label className="seconds-edit">TIME LIMIT
                      <select value={q.seconds} onChange={e => setCustomQuestions(old => old.map((x, k) => (k === i ? { ...x, seconds: Number(e.target.value) } : x)))}>
                        <option value={10}>10 seconds</option>
                        <option value={15}>15 seconds</option>
                        <option value={20}>20 seconds</option>
                        <option value={30}>30 seconds</option>
                      </select>
                    </label>
                    <button className="remove-question" disabled={customQuestions.length <= 1} onClick={() => setCustomQuestions(old => old.filter((_, k) => k !== i))}>Remove</button>
                  </div>
                </details>
              ))}
              <button
                className="text-button"
                disabled={customQuestions.length >= 20}
                onClick={() =>
                  setCustomQuestions(old => [
                    ...old,
                    { text: 'New question', options: ['Option A', 'Option B', 'Option C', 'Option D'], answer: 0, seconds: 15, explanation: 'Review the correct answer.' },
                  ])
                }
              >
                <Plus size={16} /> {customQuestions.length >= 20 ? 'Question limit reached' : 'Add question'}
              </button>
            </div>

            <button className="btn wide" disabled={busy} onClick={hostGame}>
              {busy ? <LoaderCircle className="spin" size={17} /> : <Radio size={17} />} Create game room
            </button>
          </div>
        )}

        {/* --- JOIN SETUP --- */}
        {view === 'join' && (
          <div className="panel compact">
            <button className="back" onClick={resetHome}><ArrowLeft size={16} /> Back</button>
            <h2>Ready to play?</h2>
            <p className="panel-sub">Ask the host for their 6-digit PIN, pick your name &amp; avatar.</p>

            <label className="field-label">YOUR NAME</label>
            <input value={name} maxLength={24} onChange={e => persistName(e.target.value)} placeholder="Pick a player name" />

            <label className="field-label">PICK YOUR AVATAR</label>
            <div className="avatar-row">
              {AVATARS.map(av => (
                <button
                  key={av}
                  type="button"
                  className={'avatar-btn' + (avatar === av ? ' active' : '')}
                  onClick={() => setAvatar(av)}
                  aria-label={'Choose avatar ' + av}
                >
                  {av}
                </button>
              ))}
            </div>

            <label className="field-label">GAME PIN</label>
            <input value={pin} inputMode="numeric" maxLength={6} onChange={e => setPin(e.target.value.replace(/\D/g, ''))} placeholder="000000" />

            <button className="btn wide" disabled={busy} onClick={joinGame}>
              {busy ? <LoaderCircle className="spin" size={17} /> : <Gamepad2 size={17} />} Join game
            </button>
          </div>
        )}

        {/* --- LIVE ONLINE ROOM --- */}
        {view === 'room' && room && (
          <div className="room-wrap">
            <div className="room-head">
              <button className="back" onClick={resetHome}><ArrowLeft size={16} /> Leave room</button>
              <span className={'status ' + room.status}>
                {room.status === 'lobby' ? 'WAITING ROOM' : room.status === 'question' ? 'QUESTION LIVE' : room.status === 'results' ? 'ROUND RESULTS' : 'GAME FINISHED'}
              </span>
            </div>

            {room.status === 'lobby' && (
              <>
                <div className="pin-card">
                  <div>
                    <small>GAME PIN</small>
                    <strong>{room.code}</strong>
                    <span>Share this code or invite link with your players</span>
                  </div>
                  <div className="pin-actions">
                    <button className="copy" onClick={copyPin}><Copy size={16} /> Copy PIN</button>
                    <button className="copy" onClick={copyInviteLink}><Users size={16} /> Copy invite link</button>
                  </div>
                </div>
                <div className="players-card">
                  <div className="section-head">
                    <h3><Users size={18} /> Players in the room</h3>
                    <span>{room.players.length}</span>
                  </div>
                  {room.players.length === 0 ? (
                    <p className="empty">You’re first in! Share the PIN — or add a demo practice player below to test solo.</p>
                  ) : (
                    <div className="player-chips">
                      {room.players.map((p, i) => (
                        <span key={p.id} style={{ '--chip': OPTION_COLORS[i % OPTION_COLORS.length] } as React.CSSProperties}>
                          {p.avatar || '⚡'} {p.name}
                        </span>
                      ))}
                    </div>
                  )}
                  {isHost ? (
                    <div className="qz-action-row" style={{ marginTop: 14 }}>
                      <button className="btn" style={{ flex: 1 }} disabled={busy || room.players.length === 0} onClick={start}>
                        Start game <ArrowRight size={17} />
                      </button>
                      <button className="btn secondary" disabled={busy} onClick={addDemoBot}>＋ Add Demo Player</button>
                    </div>
                  ) : (
                    <div className="waiting"><LoaderCircle size={17} className="spin" /> Waiting for host to start…</div>
                  )}
                </div>
              </>
            )}

            {room.status === 'question' && current && (
              <div className="game-card">
                <div className="question-meta">
                  <span className={room.current_index === room.questions.length - 1 ? 'clutch-tag' : ''}>
                    {room.current_index === room.questions.length - 1 ? '⚡ CLUTCH ROUND · 2× POINTS' : 'ROUND ' + (room.current_index + 1) + ' / ' + room.questions.length}
                  </span>
                  <span className={'timer ' + (remaining <= 5 ? 'urgent' : '')}>{remaining}s</span>
                </div>
                <div className="timer-track">
                  <span style={{ width: (remaining / current.seconds) * 100 + '%' }} />
                </div>
                <h2 className="question-title">{current.text}</h2>
                <div className="answer-grid">
                  {current.options.map((o, i) => (
                    <button
                      key={i}
                      className={'answer-option ' + (selected === i ? 'chosen' : '')}
                      style={{ '--answer': OPTION_COLORS[i] } as React.CSSProperties}
                      disabled={!!playerId && selected !== null}
                      onClick={() => answer(i)}
                    >
                      <span>{String.fromCharCode(65 + i)}</span>
                      {o}
                      {selected === i && <Check size={18} />}
                    </button>
                  ))}
                </div>
                {playerId && (
                  <div className="answer-status">
                    {selected !== null ? '✓ Answer locked in! Watch the leaderboard reveal.' : 'Tap an answer (or press A–D / 1–4) before time runs out.'}
                  </div>
                )}
                {isHost && (
                  <div className="host-progress">
                    <span>{answeredCount} / {room.players.length} players answered</span>
                    <button className="btn sm" onClick={next} disabled={busy}>End question <ArrowRight size={15} /></button>
                  </div>
                )}
              </div>
            )}

            {(room.status === 'results' || room.status === 'finished') && (
              <div className="results-card">
                <div className="results-icon"><Trophy size={28} /></div>
                <h2>{room.status === 'finished' ? 'That’s a wrap!' : 'Round complete'}</h2>
                <p>{room.status === 'finished' ? 'Final standings are in. Bragging rights settled.' : 'Here’s how the room is doing so far.'}</p>

                {current && room.status === 'results' && (
                  <div className="correct-reveal">
                    <span>Correct answer</span>
                    <strong>{current.options[current.answer ?? room.last_question_correct ?? 0]}</strong>
                    {current.explanation && <small>{current.explanation}</small>}
                  </div>
                )}

                {room.status === 'finished' && leaderboard.length >= 2 && (
                  <div className="podium">
                    {leaderboard[1] && (
                      <div className="podium-col">
                        <span className="podium-medal">🥈</span>
                        <span className="podium-name">{leaderboard[1].avatar || '⚡'} {leaderboard[1].name}</span>
                        <span className="podium-pts">{leaderboard[1].score} pts</span>
                      </div>
                    )}
                    <div className="podium-col first">
                      <span className="podium-medal">🥇</span>
                      <span className="podium-name">{leaderboard[0].avatar || '👑'} {leaderboard[0].name}</span>
                      <span className="podium-pts">{leaderboard[0].score} pts</span>
                    </div>
                    {leaderboard[2] ? (
                      <div className="podium-col">
                        <span className="podium-medal">🥉</span>
                        <span className="podium-name">{leaderboard[2].avatar || '🔥'} {leaderboard[2].name}</span>
                        <span className="podium-pts">{leaderboard[2].score} pts</span>
                      </div>
                    ) : (
                      <div />
                    )}
                  </div>
                )}

                <div className="leaderboard">
                  <div className="section-head">
                    <h3><Trophy size={18} /> Leaderboard</h3>
                    <span>{leaderboard.length} players</span>
                  </div>
                  {leaderboard.map((p, i) => (
                    <div className="leader-row" key={p.id}>
                      <span className={'rank rank-' + i}>{i === 0 ? <Crown size={16} /> : String(i + 1).padStart(2, '0')}</span>
                      <strong>{p.avatar || '⚡'} {p.name}{p.id === playerId ? ' (you)' : ''}</strong>
                      <span className="points">{p.score} pts</span>
                    </div>
                  ))}
                </div>

                {isHost && room.status !== 'finished' && (
                  <button className="btn wide" disabled={busy} onClick={next}>
                    {room.current_index === room.questions.length - 1 ? 'Finish game' : 'Next question'} <ArrowRight size={17} />
                  </button>
                )}
                {isHost && room.status === 'finished' && (
                  <button className="btn wide" onClick={() => { setView('host'); setRoom(null); }}>
                    <RotateCcw size={16} /> Host a rematch
                  </button>
                )}
                <div style={{ marginTop: 10 }}>
                  <button className="text-button" onClick={copyPin}><Copy size={15} /> Copy room PIN ({room.code})</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- OFFLINE PARTY PASS-AND-PLAY SETUP --- */}
        {view === 'party-setup' && (
          <div className="panel">
            <button className="back" onClick={resetHome}><ArrowLeft size={16} /> Back</button>
            <h2>Offline Party Pass-and-Play</h2>
            <p className="panel-sub">Share one phone, tablet, or laptop around the table — zero internet or server needed!</p>

            <label className="field-label">PLAYERS ({partyPlayers.length} / 8)</label>
            {partyPlayers.map((p, idx) => (
              <div key={p.id} className="player-input-row">
                <button
                  type="button"
                  className="avatar-btn"
                  onClick={() => setPartyPlayers(old => old.map((x, j) => (j === idx ? { ...x, avatar: AVATARS[(AVATARS.indexOf(x.avatar) + 1) % AVATARS.length] } : x)))}
                  title="Tap to cycle avatar"
                >
                  {p.avatar}
                </button>
                <input
                  value={p.name}
                  maxLength={20}
                  onChange={e => setPartyPlayers(old => old.map((x, j) => (j === idx ? { ...x, name: e.target.value } : x)))}
                  placeholder={'Player ' + (idx + 1)}
                />
                {partyPlayers.length > 2 && (
                  <button type="button" className="remove-question" onClick={() => setPartyPlayers(old => old.filter((_, j) => j !== idx))}>✕</button>
                )}
              </div>
            ))}
            {partyPlayers.length < 8 && (
              <div className="player-input-row">
                <input
                  value={partyDraftName}
                  maxLength={20}
                  onChange={e => setPartyDraftName(e.target.value)}
                  placeholder="Add another player name…"
                />
                <button
                  type="button"
                  className="btn secondary sm"
                  onClick={() => {
                    const nm = partyDraftName.trim() || ('Player ' + (partyPlayers.length + 1));
                    setPartyPlayers(old => [...old, { id: 'pp_' + Date.now(), name: nm, avatar: AVATARS[old.length % AVATARS.length], score: 0 }]);
                    setPartyDraftName('');
                  }}
                >
                  <Plus size={15} /> Add
                </button>
              </div>
            )}

            <label className="field-label" style={{ marginTop: 16 }}>CHOOSE A LIVE INTERNET PACK</label>
            <div className="preset-row">
              {LIVE_WEB_PACKS.map(pack => (
                <button
                  key={pack.id}
                  type="button"
                  className={'preset-chip' + (partyPackId === pack.id ? ' active' : '')}
                  onClick={() => setPartyPackId(pack.id)}
                >
                  {pack.emoji} {pack.name}
                </button>
              ))}
            </div>

            <button className="btn gold wide" disabled={busy} onClick={startPartyMatch}>
              <Users size={17} /> {busy ? 'Fetching fresh web questions…' : 'Start Pass-and-Play Party →'}
            </button>
          </div>
        )}

        {/* --- OFFLINE PARTY PASS-AND-PLAY LIVE GAME --- */}
        {view === 'party-play' && (
          <div className="room-wrap">
            <div className="room-head">
              <button className="back" onClick={resetHome}><ArrowLeft size={16} /> Exit party</button>
              <span className="status question">
                {partyPhase === 'finished' ? 'FINAL STANDINGS' : `Q${partyQIdx + 1}/${partyDeck.length} · ${partyPlayers[partyTurnIdx]?.name}`}
              </span>
            </div>

            {partyPhase === 'pass' && partyPlayers[partyTurnIdx] && (
              <div className="game-card" style={{ textAlign: 'center', padding: '32px 18px' }}>
                <div style={{ fontSize: 48, marginBottom: 8 }}>{partyPlayers[partyTurnIdx].avatar}</div>
                <h2>Pass to {partyPlayers[partyTurnIdx].name}!</h2>
                <p className="muted">Question {partyQIdx + 1} of {partyDeck.length} {partyQIdx === partyDeck.length - 1 ? '· ⚡ CLUTCH ROUND (2× POINTS!)' : ''}</p>
                <button className="btn" style={{ marginTop: 12 }} onClick={() => setPartyPhase('answer')}>
                  I’m {partyPlayers[partyTurnIdx].name} — Reveal Question →
                </button>
              </div>
            )}

            {partyPhase === 'answer' && partyDeck[partyQIdx] && (
              <div className="game-card">
                <div className="question-meta">
                  <span className={partyQIdx === partyDeck.length - 1 ? 'clutch-tag' : ''}>
                    {partyPlayers[partyTurnIdx]?.avatar} {partyPlayers[partyTurnIdx]?.name} · {partyQIdx === partyDeck.length - 1 ? '⚡ CLUTCH 2×' : 'ROUND ' + (partyQIdx + 1)}
                  </span>
                </div>
                <h2 className="question-title">{partyDeck[partyQIdx].text}</h2>
                <div className="answer-grid">
                  {partyDeck[partyQIdx].options.map((opt, i) => (
                    <button
                      key={i}
                      className="answer-option"
                      style={{ '--answer': OPTION_COLORS[i] } as React.CSSProperties}
                      onClick={() => submitPartyAnswer(i)}
                    >
                      <span>{String.fromCharCode(65 + i)}</span> {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {partyPhase === 'reveal' && partyDeck[partyQIdx] && (
              <div className="results-card">
                <h2>{partyAward > 0 ? `🎉 Correct! +${partyAward} pts` : 'Not quite this turn!'}</h2>
                <div className="correct-reveal">
                  <span>Correct answer</span>
                  <strong>{partyDeck[partyQIdx].options[partyDeck[partyQIdx].answer ?? 0]}</strong>
                  {partyDeck[partyQIdx].explanation && <small>{partyDeck[partyQIdx].explanation}</small>}
                </div>
                <button className="btn wide" onClick={advancePartyTurn}>Continue →</button>
              </div>
            )}

            {partyPhase === 'finished' && (
              <div className="results-card">
                <div className="results-icon"><Trophy size={28} /></div>
                <h2>Party Champion Crowned!</h2>
                {(() => {
                  const ranked = [...partyPlayers].sort((a, b) => b.score - a.score);
                  return (
                    <>
                      <div className="podium">
                        {ranked[1] && (
                          <div className="podium-col">
                            <span className="podium-medal">🥈</span>
                            <span className="podium-name">{ranked[1].avatar} {ranked[1].name}</span>
                            <span className="podium-pts">{ranked[1].score} pts</span>
                          </div>
                        )}
                        <div className="podium-col first">
                          <span className="podium-medal">🥇</span>
                          <span className="podium-name">{ranked[0].avatar} {ranked[0].name}</span>
                          <span className="podium-pts">{ranked[0].score} pts</span>
                        </div>
                        {ranked[2] && (
                          <div className="podium-col">
                            <span className="podium-medal">🥉</span>
                            <span className="podium-name">{ranked[2].avatar} {ranked[2].name}</span>
                            <span className="podium-pts">{ranked[2].score} pts</span>
                          </div>
                        )}
                      </div>
                      <div className="leaderboard">
                        {ranked.map((p, i) => (
                          <div className="leader-row" key={p.id}>
                            <span className={'rank rank-' + i}>{i === 0 ? <Crown size={16} /> : String(i + 1).padStart(2, '0')}</span>
                            <strong>{p.avatar} {p.name}</strong>
                            <span className="points">{p.score} pts</span>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
                <div className="qz-action-row">
                  <button className="btn" style={{ flex: 1 }} onClick={startPartyMatch}><RotateCcw size={16} /> Instant Rematch</button>
                  <button className="btn secondary" onClick={() => setView('party-setup')}>Change Players / Pack</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- SOLO LIVE ARCADE --- */}
        {view === 'solo-arcade' && (
          <div className="room-wrap">
            <div className="room-head">
              <button className="back" onClick={resetHome}><ArrowLeft size={16} /> Back</button>
              <span className="status question">SCORE {arcadeScore} · 🔥 {arcadeStreak} STREAK</span>
            </div>

            {!arcadeFinished && arcadeCurrent && (
              <div className="game-card">
                <div className="question-meta">
                  <span className={arcadeQIdx === arcadeDeck.length - 1 ? 'clutch-tag' : ''}>
                    {arcadeQIdx === arcadeDeck.length - 1 ? '⚡ CLUTCH ROUND · 2× POINTS' : 'ROUND ' + (arcadeQIdx + 1) + ' / ' + arcadeDeck.length}
                  </span>
                  <span className={'timer ' + (arcadeTimeLeft <= 5 ? 'urgent' : '')}>{arcadeTimeLeft}s</span>
                </div>
                <div className="timer-track">
                  <span style={{ width: (arcadeTimeLeft / arcadeQSeconds) * 100 + '%' }} />
                </div>
                <h2 className="question-title">{arcadeCurrent.text}</h2>
                <div className="answer-grid">
                  {arcadeCurrent.options.map((o, i) => {
                    let cls = 'answer-option';
                    if (arcadeRevealed) {
                      if (i === arcadeCurrent.answer) cls += ' is-correct';
                      else if (i === arcadeSelected) cls += ' is-wrong';
                    }
                    return (
                      <button
                        key={i}
                        className={cls}
                        style={{ '--answer': OPTION_COLORS[i] } as React.CSSProperties}
                        disabled={arcadeRevealed}
                        onClick={() => submitArcadeAnswer(i)}
                      >
                        <span>{String.fromCharCode(65 + i)}</span> {o}
                      </button>
                    );
                  })}
                </div>
                {arcadeRevealed && (
                  <div className="correct-reveal">
                    <span>{arcadeSelected === arcadeCurrent.answer ? '✓ Correct! Speed + Streak points added.' : 'Correct answer'}</span>
                    <strong>{arcadeCurrent.options[arcadeCurrent.answer ?? 0]}</strong>
                    {arcadeCurrent.explanation && <small>{arcadeCurrent.explanation}</small>}
                  </div>
                )}
                {arcadeRevealed && (
                  <button
                    className="btn wide"
                    onClick={() => {
                      if (arcadeQIdx + 1 >= arcadeDeck.length) {
                        setArcadeFinished(true);
                      } else {
                        setArcadeQIdx(i => i + 1);
                        setArcadeSelected(null);
                        setArcadeRevealed(false);
                        setArcadeQStart(Date.now());
                        setArcadeQSeconds(arcadeDeck[arcadeQIdx + 1]?.seconds || 15);
                      }
                    }}
                  >
                    {arcadeQIdx + 1 >= arcadeDeck.length ? 'See Final Score →' : 'Next Round →'}
                  </button>
                )}
              </div>
            )}

            {arcadeFinished && (
              <div className="results-card">
                <div className="results-icon"><Trophy size={28} /></div>
                <h2>{arcadeScore.toLocaleString()} points!</h2>
                <p>{arcadeCorrect} / {arcadeDeck.length} correct · Best streak: 🔥 {arcadeBestStreak} · Clutch 2× finale included</p>
                <div className="qz-action-row" style={{ marginTop: 18 }}>
                  <button className="btn" style={{ flex: 1 }} onClick={() => startSoloArcade(arcadePackId)}><RotateCcw size={16} /> Play Again</button>
                  <button className="btn secondary" onClick={resetHome}>Try another mode</button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <footer>
        <div className="live-footer-card">
          <div className="live-footer-top">
            <div className="live-footer-brand">
              <span className="brand-mark" aria-hidden="true">⚡</span>
              <div>
                <strong>QZ Live · Multiplayer Quiz Arena</strong>
                <p>Host 6-digit PIN rooms, play offline Pass-and-Play, or race live internet speed rounds — made for curious minds.</p>
              </div>
            </div>
            <nav className="live-footer-pills" aria-label="QZ Live footer links">
              <a className="live-footer-pill accent" href={soloHubUrl}>⚡ Quiz Arena Hub</a>
              <a className="live-footer-pill" href="https://quiz-app-henna-omega.vercel.app/web-daily.html" target="_blank" rel="noreferrer">🌐 Daily Web</a>
            </nav>
          </div>
          <div className="live-footer-bottom">
            <span>© 2026 QZ LIVE / PLAY TOGETHER</span>
            <span>Fresh live internet quizzes · 6-digit PIN rooms · Made for curious minds <span style={{ color: 'var(--volt)' }}>✳</span></span>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default App;

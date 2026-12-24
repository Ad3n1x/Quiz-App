/* QZ Core — Storage, XP/Levels, Streaks & Freeze, Audio, Confetti, Theme, Modals, Sharing & Quiz Codec. */
(function (global) {
  'use strict';

  const STORAGE_PROFILE = 'qz_profile_v2';
  const STORAGE_LEGACY_STATS = 'qzStats';
  const STORAGE_THEME = 'qz-theme';
  const STORAGE_SOUND = 'qz-sound-enabled';
  const STORAGE_PLAYER_ID = 'qz-daily-player-id';
  const STORAGE_PLAYER_NAME = 'qz-daily-name';
  const STORAGE_MY_QUIZZES = 'qz-my-quizzes-v1';

  const RANKS = [
    { level: 1, minXp: 0, title: 'Curious Mind', badge: '🌱' },
    { level: 2, minXp: 200, title: 'Quick Thinker', badge: '⚡' },
    { level: 3, minXp: 550, title: 'Sharp Contender', badge: '🎯' },
    { level: 4, minXp: 1100, title: 'Quiz Scholar', badge: '🧠' },
    { level: 5, minXp: 1900, title: 'Brain Champion', badge: '🔥' },
    { level: 6, minXp: 3000, title: 'QZ Grandmaster', badge: '👑' }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_quiz', title: 'First Spark', desc: 'Complete your very first QZ quiz.', icon: '✨' },
    { id: 'daily_done', title: 'Daily Regular', desc: 'Complete a Daily Challenge.', icon: '📅' },
    { id: 'perfect_score', title: 'Flawless', desc: 'Score 100% on any quiz.', icon: '💎' },
    { id: 'streak_3', title: 'On Fire', desc: 'Reach a 3-day activity streak.', icon: '🔥' },
    { id: 'streak_7', title: 'Unstoppable', desc: 'Reach a 7-day activity streak.', icon: '🏆' },
    { id: 'speedster', title: 'Quick Draw', desc: 'Answer a question correctly in under 4 seconds.', icon: '⚡' },
    { id: 'math_whiz', title: 'Math Mind', desc: 'Score 80% or higher on a Math quiz.', icon: '➗' },
    { id: 'science_pro', title: 'STEM Ace', desc: 'Score 80% or higher on Physics or Chemistry.', icon: '🔬' },
    { id: 'comeback_kid', title: 'Redemption Arc', desc: 'Get right a question from your Mistakes Book.', icon: '🛡️' },
    { id: 'blitz_master', title: 'Blitz Machine', desc: 'Complete a 60-Second Quick Blitz.', icon: '🚀' },
    { id: 'quiz_builder', title: 'Quiz Architect', desc: 'Publish a custom quiz in QZ Studio.', icon: '🛠️' },
    { id: 'web_scholar', title: 'Web Explorer', desc: 'Play a fresh daily quiz generated from the internet.', icon: '🌐' },
    { id: 'curious_mind', title: 'Curious Mind', desc: 'Learn from 25+ web-sourced facts across Wikipedia, NASA & world trivia.', icon: '🧠' }
  ];

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function todayKey(date) {
    const d = date || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function dayDiff(keyA, keyB) {
    if (!keyA || !keyB) return 999;
    const a = new Date(keyA + 'T00:00:00');
    const b = new Date(keyB + 'T00:00:00');
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function formatDateShort(dayKey) {
    try {
      const key = dayKey || todayKey();
      const parts = String(key).split('-').map(Number);
      if (parts.length === 3 && parts.every(function (n) { return !isNaN(n); })) {
        const d = new Date(parts[0], parts[1] - 1, parts[2]);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) || key;
      }
      return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (e) {
      return String(dayKey || 'Today');
    }
  }

  function formatDateLong(dayKey) {
    try {
      const key = dayKey || todayKey();
      const parts = String(key).split('-').map(Number);
      if (parts.length === 3 && parts.every(function (n) { return !isNaN(n); })) {
        const d = new Date(parts[0], parts[1] - 1, parts[2]);
        return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) || key;
      }
      return new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    } catch (e) {
      return String(dayKey || 'Today');
    }
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function seededRandom(seedNum) {
    let seed = seedNum >>> 0;
    return function () {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededShuffle(arr, seedInput) {
    const copy = arr.slice();
    const rnd = seededRandom(typeof seedInput === 'number' ? seedInput >>> 0 : hashString(String(seedInput)));
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function seededDailyItems(arr, count, dayKey) {
    const shuffled = seededShuffle(arr, 'qz-daily-' + dayKey);
    const rnd = seededRandom(hashString('qz-daily-opts-' + dayKey));
    return shuffled.slice(0, count).map(function (item, idx) {
      const pairs = item.a.map(function (text, i) { return { text: text, isCorrect: i === item.correct }; });
      for (let i = pairs.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        const tmp = pairs[i];
        pairs[i] = pairs[j];
        pairs[j] = tmp;
      }
      const newCorrect = pairs.findIndex(function (p) { return p.isCorrect; });
      return {
        id: item.id + '-d' + dayKey + '-' + idx,
        q: item.q,
        a: pairs.map(function (p) { return p.text; }),
        correct: newCorrect,
        why: item.why || '',
        hint: item.hint || '',
        subject: item.subject || 'general'
      };
    });
  }

  function uid(prefix) {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return (prefix || 'qz_') + global.crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    }
    return (prefix || 'qz_') + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function defaultProfile() {
    return {
      version: 2,
      xp: 0,
      streak: 0,
      bestStreak: 0,
      lastActiveDay: '',
      streakFreezes: 1,
      daily: {
        lastDay: '',
        best: 0,
        played: 0,
        perfect: 0,
        days: {}
      },
      subjectBests: {},
      missed: [],
      bookmarks: [],
      seenIds: [],
      history: [],
      achievements: [],
      webFactsLearned: 0,
      webQuizzesPlayed: 0,
      playerName: '',
      freezeNotice: ''
    };
  }

  function normalizeProfile(raw) {
    const base = defaultProfile();
    if (!raw || typeof raw !== 'object') return base;
    base.xp = Math.max(0, Number(raw.xp) || 0);
    base.streak = Math.max(0, Number(raw.streak) || 0);
    base.bestStreak = Math.max(base.streak, Number(raw.bestStreak) || 0);
    base.lastActiveDay = typeof raw.lastActiveDay === 'string' ? raw.lastActiveDay : '';
    base.streakFreezes = typeof raw.streakFreezes === 'number' ? Math.max(0, Math.min(2, raw.streakFreezes)) : 1;
    if (raw.daily && typeof raw.daily === 'object') {
      base.daily.lastDay = typeof raw.daily.lastDay === 'string' ? raw.daily.lastDay : '';
      base.daily.best = Math.max(0, Number(raw.daily.best) || 0);
      base.daily.played = Math.max(0, Number(raw.daily.played) || 0);
      base.daily.perfect = Math.max(0, Number(raw.daily.perfect) || 0);
      base.daily.days = raw.daily.days && typeof raw.daily.days === 'object' ? raw.daily.days : {};
    }
    base.subjectBests = raw.subjectBests && typeof raw.subjectBests === 'object' ? raw.subjectBests : {};
    base.missed = Array.isArray(raw.missed) ? raw.missed.slice(0, 120) : [];
    base.bookmarks = Array.isArray(raw.bookmarks) ? raw.bookmarks.slice(0, 120) : [];
    base.seenIds = Array.isArray(raw.seenIds) ? raw.seenIds.slice(-400) : [];
    base.history = Array.isArray(raw.history) ? raw.history.slice(0, 30) : [];
    base.achievements = Array.isArray(raw.achievements) ? raw.achievements : [];
    base.webFactsLearned = Math.max(0, Number(raw.webFactsLearned) || 0);
    base.webQuizzesPlayed = Math.max(0, Number(raw.webQuizzesPlayed) || 0);
    base.playerName = typeof raw.playerName === 'string' ? raw.playerName.slice(0, 24) : '';
    base.blitzBestScore = Math.max(0, Number(raw.blitzBestScore) || 0);
    base.dailyLocalBoards = raw.dailyLocalBoards && typeof raw.dailyLocalBoards === 'object' ? raw.dailyLocalBoards : {};
    base.activityByDate = raw.activityByDate && typeof raw.activityByDate === 'object' ? raw.activityByDate : {};
    base.freezeNotice = '';
    return base;
  }

  function getProfile() {
    const saved = safeGet(STORAGE_PROFILE);
    let profile;
    if (saved) {
      try { profile = normalizeProfile(JSON.parse(saved)); } catch (e) { profile = defaultProfile(); }
    } else {
      profile = defaultProfile();
      // Migrate legacy qzStats seamlessly so returning players keep their progress!
      try {
        const legacy = JSON.parse(safeGet(STORAGE_LEGACY_STATS) || '{}');
        if (legacy && typeof legacy === 'object') {
          profile.daily.played = Number(legacy.played) || 0;
          profile.daily.perfect = Number(legacy.perfect) || 0;
          profile.daily.best = Number(legacy.best) || 0;
          profile.daily.lastDay = typeof legacy.lastDay === 'string' ? legacy.lastDay : '';
          if (profile.daily.lastDay) profile.lastActiveDay = profile.daily.lastDay;
          profile.xp = profile.daily.played * 120 + profile.daily.perfect * 200;
        }
      } catch (e) {}
    }

    // Check streak continuity today (apply Streak Freeze kindly if exactly 1 day missed)
    const today = todayKey();
    if (profile.lastActiveDay && profile.lastActiveDay !== today) {
      const gap = dayDiff(profile.lastActiveDay, today);
      if (gap > 2) {
        profile.streak = 0;
        saveProfile(profile);
      } else if (gap === 2 && profile.streak > 0) {
        if (profile.streakFreezes > 0) {
          profile.streakFreezes -= 1;
          profile.lastActiveDay = todayKey(new Date(Date.now() - 86400000));
          profile.freezeNotice = 'Streak Freeze activated! Your ' + profile.streak + '-day streak stayed alive.';
          saveProfile(profile);
        } else {
          profile.streak = 0;
          profile.freezeNotice = 'Your daily streak reset — start a fresh run today!';
          saveProfile(profile);
        }
      }
    }
    return enrichProfile(profile);
  }

  function enrichProfile(p) {
    const hist = Array.isArray(p.history) ? p.history : [];
    const totalQuizzes = hist.length;
    let totalAnswered = 0, totalCorrect = 0;
    hist.forEach(function (h) { totalAnswered += Number(h.total) || 0; totalCorrect += Number(h.score) || 0; });
    const dailyDays = p.daily && p.daily.days ? p.daily.days : {};
    const dailyChallengeDates = Object.keys(dailyDays);
    const today = todayKey();
    const dailyChallengeBest = dailyDays[today] ? Object.assign({ key: today }, dailyDays[today]) : null;
    return Object.assign({}, p, {
      nickname: p.playerName || '',
      dailyStreak: Number(p.streak) || 0,
      streakFreezes: Number(p.streakFreezes) || 0,
      totalQuizzes: totalQuizzes,
      totalAnswered: totalAnswered,
      totalCorrect: totalCorrect,
      blitzBestScore: Number(p.blitzBestScore) || 0,
      dailyChallengeDates: dailyChallengeDates,
      dailyChallengeBest: dailyChallengeBest,
      activityByDate: p.activityByDate || {}
    });
  }

  function getDailyDateString() {
    const key = todayKey();
    return { key: key, label: formatDateLong(key) };
  }

  function getRank(xp) {
    const info = getRankInfo(xp);
    return {
      level: info.current.level,
      name: info.current.title,
      title: info.current.title,
      xp: info.xp,
      next: info.next,
      progressPct: info.progressPct
    };
  }

  function burstConfetti(origin, count) {
    return celebrateConfetti();
  }

  function encodeDuelPayload(duel) {
    const compact = {
      t: String(duel.title || 'QZ Challenge'),
      m: String(duel.mode || 'mixed'),
      s: Number(duel.score) || 0,
      tot: Number(duel.total) || 10,
      n: String(duel.name || 'A friend').slice(0, 24)
    };
    const bytes = new TextEncoder().encode(JSON.stringify(compact));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeDuelPayload(code) {
    if (!code || typeof code !== 'string') return null;
    try {
      const clean = code.trim().replace(/-/g, '+').replace(/_/g, '/');
      const pad = clean.length % 4 ? '='.repeat(4 - (clean.length % 4)) : '';
      const bin = atob(clean + pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const p = JSON.parse(new TextDecoder().decode(bytes));
      if (!p || typeof p.s !== 'number') return null;
      return {
        title: String(p.t || 'QZ Challenge'),
        mode: String(p.m || 'mixed'),
        score: Number(p.s) || 0,
        total: Number(p.tot) || 10,
        name: String(p.n || 'A friend')
      };
    } catch (e) { return null; }
  }

  function getDailyLocalBoard(dayKey) {
    const p = getProfile();
    const board = (p.dailyLocalBoards && p.dailyLocalBoards[dayKey]) || [];
    return board.slice(0, 20);
  }

  function addDailyLocalScore(dayKey, entry) {
    const p = getProfile();
    if (!p.dailyLocalBoards) p.dailyLocalBoards = {};
    const list = (p.dailyLocalBoards[dayKey] || []).slice();
    const name = String(entry.name || 'You').trim().slice(0, 24);
    const idx = list.findIndex(function (x) { return x.name.toLowerCase() === name.toLowerCase(); });
    const clean = { name: name, score: Number(entry.score) || 0, total: Number(entry.total) || 10, timeSec: Number(entry.timeSec) || 0, ts: entry.ts || Date.now() };
    if (idx === -1) list.push(clean);
    else if (clean.score > list[idx].score || (clean.score === list[idx].score && clean.timeSec < list[idx].timeSec)) list[idx] = clean;
    list.sort(function (a, b) { return (b.score - a.score) || (a.timeSec - b.timeSec); });
    p.dailyLocalBoards[dayKey] = list.slice(0, 20);
    saveProfile(p);
  }

  async function fetchOnlineDailyBoard(dayKey) {
    const day = dayKey || todayKey();
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 3500);
    try {
      const url = '/api/daily/leaderboard?day=' + encodeURIComponent(day);
      const res = await fetch(url, { signal: ctrl ? ctrl.signal : undefined });
      clearTimeout(timer);
      if (!res.ok) return { online: false, entries: [] };
      const data = await res.json();
      return { online: true, entries: Array.isArray(data.entries) ? data.entries : [] };
    } catch (e) {
      clearTimeout(timer);
      return { online: false, entries: [] };
    }
  }

  function recordAnswerResult(qObj, isCorrect, subject) {
    const profile = getProfile();
    const qid = (qObj && qObj.id) || uid('q_');
    let redeemed = false;
    if (isCorrect) {
      const idx = profile.missed.findIndex(function (m) { return m.id === qid; });
      if (idx !== -1) { profile.missed.splice(idx, 1); redeemed = true; }
    } else if (qObj && Array.isArray(qObj.a)) {
      const idx = profile.missed.findIndex(function (m) { return m.id === qid; });
      if (idx !== -1) profile.missed.splice(idx, 1);
      profile.missed.unshift({
        id: qid, q: qObj.q, a: qObj.a.slice(), correct: qObj.correct, why: qObj.why || '', hint: qObj.hint || '', subject: subject || qObj.subject || 'general', missedAt: Date.now()
      });
    }
    saveProfile(profile);
    return redeemed;
  }

  function saveProfile(profile) {
    safeSet(STORAGE_PROFILE, JSON.stringify(profile));
    // Mirror daily fields to legacy key for backward compatibility
    try {
      safeSet(STORAGE_LEGACY_STATS, JSON.stringify({
        played: profile.daily.played,
        perfect: profile.daily.perfect,
        best: profile.daily.best,
        lastDay: profile.daily.lastDay
      }));
    } catch (e) {}
  }

  function getRankInfo(xp) {
    const safeXp = Math.max(0, Number(xp) || 0);
    let current = RANKS[0];
    let next = null;
    for (let i = 0; i < RANKS.length; i++) {
      if (safeXp >= RANKS[i].minXp) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const span = next ? (next.minXp - current.minXp) : 1;
    const progressPct = next ? Math.min(100, Math.round(((safeXp - current.minXp) / span) * 100)) : 100;
    return { current: current, next: next, progressPct: progressPct, xp: safeXp };
  }

  function touchActivityStreak(profile, nowDay) {
    const day = nowDay || todayKey();
    let streakIncreased = false;
    if (profile.lastActiveDay === day) {
      // Already counted today
    } else if (profile.lastActiveDay && dayDiff(profile.lastActiveDay, day) === 1) {
      profile.streak += 1;
      profile.lastActiveDay = day;
      streakIncreased = true;
    } else {
      profile.streak = 1;
      profile.lastActiveDay = day;
      streakIncreased = true;
    }
    if (profile.streak > profile.bestStreak) profile.bestStreak = profile.streak;
    if (streakIncreased && profile.streak > 0 && profile.streak % 5 === 0 && profile.streakFreezes < 2) {
      profile.streakFreezes += 1;
    }
    return streakIncreased;
  }

  function unlockAchievement(profile, id) {
    if (!profile.achievements.includes(id)) {
      profile.achievements.push(id);
      const found = ACHIEVEMENTS.find(function (a) { return a.id === id; });
      if (found) {
        setTimeout(function () {
          toast(found.icon + ' Badge unlocked: ' + found.title, 'success');
          sound.play('perfect');
        }, 420);
      }
      return found;
    }
    return null;
  }

  function markQuestionSeen(profile, id) {
    if (!id) return;
    const idx = profile.seenIds.indexOf(id);
    if (idx !== -1) profile.seenIds.splice(idx, 1);
    profile.seenIds.push(id);
    if (profile.seenIds.length > 400) profile.seenIds = profile.seenIds.slice(-400);
  }

  function prioritizeUnseen(items) {
    const profile = getProfile();
    const seen = new Set(profile.seenIds);
    const unseen = [];
    const seenList = [];
    items.forEach(function (item) {
      if (seen.has(item.id)) seenList.push(item);
      else unseen.push(item);
    });
    return shuffle(unseen).concat(shuffle(seenList));
  }

  function updateMistakesAndBookmarks(profile, answerRecords) {
    let redeemedCount = 0;
    (answerRecords || []).forEach(function (rec) {
      if (!rec.questionObj || !rec.questionObj.id) return;
      const qid = rec.questionObj.id;
      if (rec.isCorrect) {
        const prevIdx = profile.missed.findIndex(function (m) { return m.id === qid; });
        if (prevIdx !== -1) {
          profile.missed.splice(prevIdx, 1);
          redeemedCount += 1;
        }
      } else {
        const prevIdx = profile.missed.findIndex(function (m) { return m.id === qid; });
        if (prevIdx !== -1) profile.missed.splice(prevIdx, 1);
        profile.missed.unshift({
          id: qid,
          q: rec.questionObj.q,
          a: rec.questionObj.a.slice(),
          correct: rec.questionObj.correct,
          why: rec.questionObj.why || '',
          hint: rec.questionObj.hint || '',
          subject: rec.questionObj.subject || 'general',
          difficulty: rec.questionObj.difficulty || 'mixed',
          chosenIndex: rec.chosenIndex,
          missedAt: Date.now()
        });
        if (profile.missed.length > 100) profile.missed = profile.missed.slice(0, 100);
      }
    });
    if (redeemedCount > 0) unlockAchievement(profile, 'comeback_kid');
    return redeemedCount;
  }

  function toggleBookmark(questionObj) {
    if (!questionObj || !questionObj.id) return false;
    const profile = getProfile();
    const idx = profile.bookmarks.findIndex(function (b) { return b.id === questionObj.id; });
    let added = false;
    if (idx !== -1) {
      profile.bookmarks.splice(idx, 1);
      added = false;
    } else {
      profile.bookmarks.unshift({
        id: questionObj.id,
        q: questionObj.q,
        a: questionObj.a.slice(),
        correct: questionObj.correct,
        why: questionObj.why || '',
        hint: questionObj.hint || '',
        subject: questionObj.subject || 'general'
      });
      if (profile.bookmarks.length > 100) profile.bookmarks = profile.bookmarks.slice(0, 100);
      added = true;
    }
    saveProfile(profile);
    return added;
  }

  function isBookmarked(qid) {
    return getProfile().bookmarks.some(function (b) { return b.id === qid; });
  }

  function removeMissedQuestion(qid) {
    const profile = getProfile();
    profile.missed = profile.missed.filter(function (m) { return m.id !== qid; });
    saveProfile(profile);
  }

  function recordQuizRun(summary) {
    const profile = getProfile();
    const day = summary.dayKey || todayKey();
    const prevXp = profile.xp;
    const prevRank = getRankInfo(prevXp).current.level;

    profile.xp += Math.max(0, Math.round(summary.xpEarned || 0));
    touchActivityStreak(profile, day);

    const accuracyPct = summary.total > 0 ? Math.round((summary.score / summary.total) * 100) : 0;
    let newPersonalBest = false;

    // Subject / Difficulty scoped personal best
    if (summary.subject && summary.mode !== 'mistakes' && summary.mode !== 'review') {
      const subKey = summary.subject;
      const diffKey = summary.difficulty || 'standard';
      if (!profile.subjectBests[subKey]) profile.subjectBests[subKey] = {};
      const prev = profile.subjectBests[subKey][diffKey] || { bestScore: 0, bestTotal: 0, bestPct: 0, attempts: 0, totalCorrect: 0, totalAnswered: 0 };
      const pct = accuracyPct;
      if (pct > prev.bestPct || (pct === prev.bestPct && summary.score > prev.bestScore)) {
        newPersonalBest = prev.attempts > 0;
        prev.bestPct = pct;
        prev.bestScore = summary.score;
        prev.bestTotal = summary.total;
      }
      prev.attempts = (prev.attempts || 0) + 1;
      prev.totalCorrect = (prev.totalCorrect || 0) + summary.score;
      prev.totalAnswered = (prev.totalAnswered || 0) + summary.total;
      prev.lastPlayed = day;
      profile.subjectBests[subKey][diffKey] = prev;
    }

    // Daily Challenge tracking
    if (summary.mode === 'daily') {
      const prevDaily = profile.daily.days[day];
      if (!prevDaily) {
        profile.daily.played += 1;
        if (summary.score === summary.total) profile.daily.perfect += 1;
      }
      if (!prevDaily || summary.score >= prevDaily.score) {
        profile.daily.days[day] = {
          score: summary.score,
          total: summary.total,
          accuracy: accuracyPct,
          xp: Math.max((prevDaily && prevDaily.xp) || 0, summary.xpEarned || 0),
          durationSec: summary.durationSec || 0,
          grid: (summary.answers || []).map(function (a) { return a.isCorrect ? 1 : 0; })
        };
      }
      if (summary.score > profile.daily.best) {
        newPersonalBest = profile.daily.best > 0;
        profile.daily.best = summary.score;
      }
      profile.daily.lastDay = day;
    }

    // Track web-generated learning facts & mark seen questions
    const isWebMode = summary.mode === 'daily-web' || summary.mode === 'web-topic' || (summary.answers || []).some(function (a) { return a.questionObj && a.questionObj.source; });
    if (isWebMode) {
      profile.webQuizzesPlayed = (profile.webQuizzesPlayed || 0) + 1;
      profile.webFactsLearned = (profile.webFactsLearned || 0) + (summary.total || 0);
      if (profile.webQuizzesPlayed >= 1) unlockAchievement(profile, 'web_scholar');
      if (profile.webFactsLearned >= 25) unlockAchievement(profile, 'curious_mind');
    }
    (summary.answers || []).forEach(function (a) {
      if (a.questionObj && a.questionObj.id) markQuestionSeen(profile, a.questionObj.id);
    });
    const redeemed = updateMistakesAndBookmarks(profile, summary.answers || []);

    // History log
    profile.history.unshift({
      mode: summary.mode || 'subject',
      title: summary.title || 'Quiz',
      subject: summary.subject || 'general',
      difficulty: summary.difficulty || 'standard',
      score: summary.score,
      total: summary.total,
      accuracy: accuracyPct,
      xp: summary.xpEarned || 0,
      durationSec: summary.durationSec || 0,
      day: day,
      ts: Date.now()
    });
    if (profile.history.length > 30) profile.history = profile.history.slice(0, 30);

    // Achievements
    unlockAchievement(profile, 'first_quiz');
    if (summary.mode === 'daily') unlockAchievement(profile, 'daily_done');
    if (summary.score === summary.total && summary.total >= 5) unlockAchievement(profile, 'perfect_score');
    if (profile.streak >= 3) unlockAchievement(profile, 'streak_3');
    if (profile.streak >= 7) unlockAchievement(profile, 'streak_7');
    if (summary.fastAnswer) unlockAchievement(profile, 'speedster');
    if (summary.subject === 'math' && accuracyPct >= 80) unlockAchievement(profile, 'math_whiz');
    if ((summary.subject === 'physics' || summary.subject === 'chemistry') && accuracyPct >= 80) unlockAchievement(profile, 'science_pro');
    if (summary.mode === 'blitz') unlockAchievement(profile, 'blitz_master');

    // Track blitz personal best & 7-day activity strip
    if (summary.mode === 'blitz' && summary.score > (profile.blitzBestScore || 0)) {
      profile.blitzBestScore = summary.score;
    }
    if (!profile.activityByDate) profile.activityByDate = {};
    const act = profile.activityByDate[day] || { quizzes: 0, questions: 0, correct: 0 };
    act.quizzes += 1;
    act.questions += summary.total || 0;
    act.correct += summary.score || 0;
    profile.activityByDate[day] = act;
    const dateKeys = Object.keys(profile.activityByDate).sort().slice(-30);
    const trimmedAct = {};
    dateKeys.forEach(function (k) { trimmedAct[k] = profile.activityByDate[k]; });
    profile.activityByDate = trimmedAct;

    if (summary.mode === 'daily') {
      addDailyLocalScore(day, {
        name: getPlayerName() || 'You',
        score: summary.score,
        total: summary.total,
        timeSec: summary.durationSec || 0,
        ts: Date.now()
      });
    }

    const newRank = getRankInfo(profile.xp);
    saveProfile(profile);
    return {
      profile: enrichProfile(profile),
      newPersonalBest: newPersonalBest,
      leveledUp: newRank.current.level > prevRank,
      rank: newRank,
      redeemedCount: redeemed
    };
  }

  function getSubjectMastery(subjectKey) {
    const profile = getProfile();
    const subBests = profile.subjectBests[subjectKey];
    if (!subBests) return { attempts: 0, accuracyPct: 0, bestPct: 0 };
    let attempts = 0, correct = 0, answered = 0, bestPct = 0;
    Object.values(subBests).forEach(function (entry) {
      attempts += entry.attempts || 0;
      correct += entry.totalCorrect || 0;
      answered += entry.totalAnswered || 0;
      bestPct = Math.max(bestPct, entry.bestPct || 0);
    });
    return {
      attempts: attempts,
      accuracyPct: answered > 0 ? Math.round((correct / answered) * 100) : 0,
      bestPct: bestPct
    };
  }

  function getPlayerId() {
    let id = safeGet(STORAGE_PLAYER_ID);
    if (!id) {
      id = uid('qz_');
      safeSet(STORAGE_PLAYER_ID, id);
    }
    return id;
  }

  function getPlayerName() {
    const p = getProfile();
    return p.playerName || safeGet(STORAGE_PLAYER_NAME) || '';
  }

  function setPlayerName(name) {
    const clean = String(name || '').trim().slice(0, 24);
    const profile = getProfile();
    profile.playerName = clean;
    saveProfile(profile);
    if (clean) safeSet(STORAGE_PLAYER_NAME, clean);
    return clean;
  }

  function getMyQuizzes() {
    try {
      const list = JSON.parse(safeGet(STORAGE_MY_QUIZZES) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }

  function saveMyQuiz(quizMeta) {
    const list = getMyQuizzes().filter(function (q) { return q.token !== quizMeta.token; });
    list.unshift(quizMeta);
    safeSet(STORAGE_MY_QUIZZES, JSON.stringify(list.slice(0, 30)));
  }

  function deleteMyQuiz(token) {
    const list = getMyQuizzes().filter(function (q) { return q.token !== token; });
    safeSet(STORAGE_MY_QUIZZES, JSON.stringify(list));
  }

  // Theme management
  function getTheme() {
    return safeGet(STORAGE_THEME) || 'dark';
  }

  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    safeSet(STORAGE_THEME, t);
    document.querySelectorAll('[data-qz-theme-toggle]').forEach(function (btn) {
      btn.innerHTML = t === 'light' ? '🌙' : '☀️';
      btn.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
      btn.setAttribute('title', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    });
  }

  function toggleTheme() {
    const next = getTheme() === 'light' ? 'dark' : 'light';
    applyTheme(next);
    return next;
  }

  // Zero-dependency Web Audio API Sound Synthesizer
  let audioCtx = null;
  function isSoundEnabled() {
    return safeGet(STORAGE_SOUND) !== '0';
  }
  function setSoundEnabled(enabled) {
    safeSet(STORAGE_SOUND, enabled ? '1' : '0');
    updateSoundButtons();
  }
  function toggleSound() {
    const next = !isSoundEnabled();
    setSoundEnabled(next);
    if (next) sound.play('click');
    return next;
  }
  function updateSoundButtons() {
    const on = isSoundEnabled();
    document.querySelectorAll('[data-qz-sound-toggle]').forEach(function (btn) {
      btn.innerHTML = on ? '🔊' : '🔇';
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? 'Mute sound effects' : 'Enable sound effects');
      btn.setAttribute('title', on ? 'Sound on (M)' : 'Sound muted (M)');
    });
  }
  function getAudioCtx() {
    if (!isSoundEnabled()) return null;
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, duration, type, volume, delay) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + (delay || 0);
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch (e) {}
  }
  const sound = {
    play: function (kind, streak) {
      if (!isSoundEnabled()) return;
      if (kind === 'click') {
        tone(520, 0.05, 'triangle', 0.04, 0);
      } else if (kind === 'correct') {
        const boost = Math.min(220, ((streak || 1) - 1) * 35);
        tone(587 + boost, 0.11, 'sine', 0.09, 0);
        tone(880 + boost, 0.17, 'sine', 0.09, 0.08);
      } else if (kind === 'wrong') {
        tone(220, 0.16, 'triangle', 0.08, 0);
        tone(174, 0.22, 'sine', 0.07, 0.09);
      } else if (kind === 'tick') {
        tone(740, 0.045, 'sine', 0.04, 0);
      } else if (kind === 'lifeline') {
        tone(440, 0.08, 'triangle', 0.06, 0);
        tone(660, 0.12, 'triangle', 0.06, 0.07);
      } else if (kind === 'finish') {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          tone(f, 0.18, 'triangle', 0.08, i * 0.09);
        });
      } else if (kind === 'perfect') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
          tone(f, 0.22, 'sine', 0.09, i * 0.08);
        });
      }
    }
  };

  // Lightweight DOM Confetti Burst
  function celebrateConfetti() {
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const container = document.createElement('div');
    container.className = 'qz-confetti-layer';
    container.setAttribute('aria-hidden', 'true');
    const colors = ['#d4ff3f', '#ff6b35', '#8b7cff', '#38bdf8', '#34d399', '#fbbf24'];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('span');
      piece.className = 'qz-confetti-bit';
      piece.style.left = Math.round(Math.random() * 100) + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
      piece.style.animationDuration = (1.4 + Math.random() * 1.1).toFixed(2) + 's';
      piece.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg)';
      container.appendChild(piece);
    }
    document.body.appendChild(container);
    setTimeout(function () { container.remove(); }, 2800);
  }

  // Non-blocking Accessible Toast
  let toastTimer = null;
  function toast(message, type) {
    let box = document.getElementById('qzToast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'qzToast';
      box.className = 'qz-toast';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    box.textContent = message;
    box.className = 'qz-toast show' + (type ? ' ' + type : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      box.classList.remove('show');
    }, 3200);
  }

  // Clipboard & Web Share helpers (never uses alert!)
  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        toast(successMessage || 'Copied to clipboard!', 'success');
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(successMessage || 'Copied to clipboard!', 'success');
      return true;
    } catch (e) {
      toast('Copy unavailable in this browser — select and copy manually.', 'warn');
      return false;
    }
  }

  async function shareContent(opts, statusEl) {
    const payload = { title: opts.title || 'QZ — Think fast. Prove it.', text: opts.text || '' };
    if (opts.url) payload.url = opts.url;
    if (navigator.share) {
      try {
        await navigator.share(payload);
        if (statusEl) statusEl.textContent = 'Shared successfully!';
        else toast('Shared!', 'success');
        return 'shared';
      } catch (e) {
        if (e && e.name === 'AbortError') return 'aborted';
      }
    }
    const fullText = opts.url && (opts.text || '').indexOf(opts.url) === -1
      ? (opts.text + '\n' + opts.url)
      : (opts.text || opts.url || '');
    const ok = await copyText(fullText, opts.successMessage || 'Scorecard copied! Paste it into WhatsApp or your group chat.');
    if (statusEl) {
      statusEl.textContent = ok
        ? (opts.successMessage || 'Copied! Paste it into WhatsApp, TikTok, or your group chat.')
        : ('Share manually: ' + fullText);
    }
    return ok ? 'copied' : 'failed';
  }

  function makeEmojiGrid(answers) {
    if (!Array.isArray(answers) || !answers.length) return '';
    const bits = answers.map(function (a) {
      const ok = typeof a === 'boolean' ? a : (a && a.isCorrect !== undefined ? a.isCorrect : (a && a.correct));
      return ok ? '🟩' : '🟥';
    });
    const rows = [];
    for (let i = 0; i < bits.length; i += 5) {
      rows.push(bits.slice(i, i + 5).join(''));
    }
    return rows.join('\n');
  }

  function getShareBaseUrl() {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      return location.origin + location.pathname;
    }
    return 'https://quiz-app-henna-omega.vercel.app/';
  }

  function getLiveUrl() {
    const host = location.hostname || '';
    if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.e2b.app') || host.endsWith('.local')) {
      return './qz-live/index.html';
    }
    // Production: QZ Live is deployed as its own app, so point directly at it
    // (the Quiz App project root has no /qz-live/ build to fall back to).
    return 'https://qz-live.vercel.app/';
  }

  // Deep link into a specific QZ Live screen: 'join' opens the 6-digit PIN
  // entry, 'host' opens room setup, 'party'/'arcade' open those modes.
  function getLiveUrlMode(mode) {
    const base = getLiveUrl();
    if (!mode) return base;
    return base + (base.indexOf('?') === -1 ? '?' : '&') + 'mode=' + encodeURIComponent(mode);
  }

  // Compact UTF-8 safe Base64URL encoder/decoder for serverless shareable Custom Quizzes!
  function encodeQuizPayload(quizObj) {
    const compact = {
      t: quizObj.title || 'Custom QZ Quiz',
      d: quizObj.description || '',
      s: Number(quizObj.timerPerQ) || 0,
      p: Number(quizObj.passingScore) || 0,
      sq: !!quizObj.shuffleQuestions,
      so: !!quizObj.shuffleOptions,
      ot: !!quizObj.oneTime,
      qs: (quizObj.questions || []).map(function (q) {
        return [q.question, q.options, Number(q.correctIndex) || 0, q.explanation || ''];
      })
    };
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeQuizPayload(code) {
    if (!code || typeof code !== 'string') return null;
    try {
      const clean = code.trim().replace(/-/g, '+').replace(/_/g, '/');
      const pad = clean.length % 4 ? '='.repeat(4 - (clean.length % 4)) : '';
      const binary = atob(clean + pad);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (!parsed || !Array.isArray(parsed.qs) || !parsed.qs.length) return null;
      return {
        title: String(parsed.t || 'Custom QZ Quiz'),
        description: String(parsed.d || ''),
        timerPerQ: Math.max(0, Number(parsed.s) || 0),
        passingScore: Math.max(0, Math.min(100, Number(parsed.p) || 0)),
        shuffleQuestions: !!parsed.sq,
        shuffleOptions: !!parsed.so,
        oneTime: !!parsed.ot,
        questions: parsed.qs.map(function (item, idx) {
          const opts = Array.isArray(item[1]) ? item[1].slice(0, 4).map(String) : [];
          const cIdx = Math.max(0, Math.min(opts.length - 1, Number(item[2]) || 0));
          return {
            id: 'cq-' + idx + '-' + hashString(item[0] || idx),
            question: String(item[0] || ''),
            options: opts,
            correctIndex: cIdx,
            solution: opts[cIdx] || '',
            explanation: String(item[3] || '')
          };
        }).filter(function (q) { return q.question && q.options.length >= 2; })
      };
    } catch (e) {
      return null;
    }
  }

  function makeShareableQuizUrl(encodedPayload) {
    const base = getShareBaseUrl().replace(/[^/]*$/, 'anscustom.html');
    return base + '?q=' + encodeURIComponent(encodedPayload);
  }

  function generateToken() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let bytes;
    try { bytes = crypto.getRandomValues(new Uint8Array(6)); }
    catch (e) { bytes = Array.from({ length: 6 }, function () { return Math.floor(Math.random() * 256); }); }
    return 'QZ-' + Array.from(bytes, function (b) { return chars[b % chars.length]; }).join('');
  }

  // Accessible Modal / Drawer Manager with focus trap & SPA cleanup
  let activeModalEl = null;
  let lastFocusEl = null;

  function closeModal() {
    if (!activeModalEl) return;
    activeModalEl.classList.remove('open');
    const toRemove = activeModalEl;
    activeModalEl = null;
    document.body.style.overflow = '';
    setTimeout(function () {
      if (toRemove && !toRemove.classList.contains('open')) toRemove.remove();
    }, 180);
    if (lastFocusEl && typeof lastFocusEl.focus === 'function' && document.contains(lastFocusEl)) {
      lastFocusEl.focus();
    }
  }

  function openModal(htmlContent, opts) {
    closeModal();
    lastFocusEl = document.activeElement;
    const overlay = document.createElement('div');
    overlay.className = 'qz-overlay open' + ((opts && opts.drawer) ? ' drawer-mode' : '');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', (opts && opts.label) || 'QZ Dialog');
    overlay.innerHTML = '<div class="qz-modal-card' + ((opts && opts.wide) ? ' wide' : '') + '">' + htmlContent + '</div>';
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    activeModalEl = overlay;

    overlay.querySelectorAll('[data-qz-close]').forEach(function (btn) {
      btn.addEventListener('click', closeModal);
    });
    const focusTarget = overlay.querySelector('[autofocus], button, [href], input, select, textarea');
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 30);
    return overlay;
  }

  function bindGlobalKeys() {
    if (global.__QZ_CORE_KEYS__) return;
    global.__QZ_CORE_KEYS__ = true;
    document.addEventListener('keydown', function (e) {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
      if (e.key === 'Escape' && activeModalEl) {
        e.preventDefault();
        closeModal();
        return;
      }
      if (!isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === 'm' || e.key === 'M') {
          toggleSound();
        }
      }
    });
    document.addEventListener('qz:before-navigate', closeModal);
  }

  function resolveElement(target, fallbackId) {
    if (!target) {
      return fallbackId && typeof document !== 'undefined' ? document.getElementById(fallbackId) : null;
    }
    if (typeof target === 'string') {
      return typeof document !== 'undefined' ? (document.getElementById(target) || document.querySelector(target)) : null;
    }
    return target;
  }

  // Unified Fully Styled Neo-Arcade Header & Player Stats Drawer
  function renderHeader(container, opts) {
    container = resolveElement(container, 'qzHeader');
    if (!container) return;
    if (opts && typeof opts === 'string') opts = { active: opts };
    opts = opts || {};
    const profile = getProfile();
    const rank = getRankInfo(profile.xp);
    const missedCount = profile.missed.length;
    const homeHref = opts.homeHref || './index.html';

    if (container.classList && typeof container.classList.add === 'function') {
      container.classList.add('qz-header', 'qz-topbar');
    }

    const path = (location.pathname || '').toLowerCase();
    const activeKey = (opts.active || '').toLowerCase();
    const isHome = activeKey === 'home' || /index\.html?$/.test(path) || path.endsWith('/');
    const isWebDaily = activeKey === 'web-daily' || /web-daily/.test(path);
    const isExplore = activeKey === 'explore' || /explore/.test(path);
    const isDaily = activeKey === 'daily' || /daily\.html?$/.test(path);
    const isArenas = activeKey === 'arenas' || /arenas|math|phyquiz|chemquiz|general|biology|tech/.test(path);
    const isProgress = activeKey === 'progress' || /progress/.test(path);
    const isStudio = activeKey === 'studio' || /customquiz|anscustom/.test(path);
    const liveHref = getLiveUrl();
    const brandTag = (opts.brandSub || 'ARENA').replace(/^\/\s*/, '');

    container.innerHTML =
      '<div class="qz-topbar-inner">' +
        '<div class="qz-topbar-left">' +
          (opts.backHref ? '<a class="qz-back-chip" href="' + escapeHtml(opts.backHref) + '">← ' + escapeHtml(opts.backLabel || 'Back') + '</a>' : '') +
          '<a class="qz-brand" href="' + escapeHtml(homeHref) + '" aria-label="QZ Home">' +
            '<span class="qz-brand-mark">⚡</span>' +
            '<span class="qz-brand-name"><b>QZ</b> <small>' + escapeHtml(brandTag) + '</small></span>' +
          '</a>' +
        '</div>' +
        '<nav class="qz-topbar-nav" aria-label="Main navigation">' +
          '<a class="qz-nav-link' + (isHome ? ' active' : '') + '" href="' + escapeHtml(homeHref) + '">Home</a>' +
          '<a class="qz-nav-link' + (isWebDaily ? ' active' : '') + '" href="./web-daily.html">🌐 Daily Web</a>' +
          '<a class="qz-nav-link' + (isExplore ? ' active' : '') + '" href="./explore.html">📡 Explore</a>' +
          '<a class="qz-nav-link' + (isDaily ? ' active' : '') + '" href="./daily.html">✦ Daily &amp; Blitz</a>' +
          '<a class="qz-nav-link' + (isArenas ? ' active' : '') + '" href="./arenas.html">Arenas</a>' +
          '<a class="qz-nav-link' + (isProgress ? ' active' : '') + '" href="./progress.html">Progress</a>' +
          '<a class="qz-nav-link' + (isStudio ? ' active' : '') + '" href="./customquiz.html">Studio</a>' +
          '<a class="qz-nav-link live-link" href="' + escapeHtml(liveHref) + '"><span class="qz-live-dot" aria-hidden="true"></span>Live</a>' +
          '<button type="button" class="qz-nav-link weak-link' + (missedCount > 0 ? ' has-mistakes' : '') + '" data-open-mistakes title="Open Mistakes Book">Weak' + (missedCount > 0 ? ' <span class="qz-nav-badge">' + missedCount + '</span>' : '') + '</button>' +
        '</nav>' +
        '<div class="qz-topbar-actions">' +
          '<button type="button" class="qz-icon-btn" data-qz-sound-toggle aria-label="Toggle sound"></button>' +
          '<button type="button" class="qz-icon-btn" data-qz-theme-toggle aria-label="Toggle theme"></button>' +
          '<span class="qz-topbar-divider" aria-hidden="true"></span>' +
          '<button type="button" class="qz-profile-pill" data-open-profile title="View your QZ progress & badges">' +
            '<span class="qz-profile-avatar">' + rank.current.badge + '</span>' +
            '<span class="qz-profile-meta"><strong>Lv. ' + rank.current.level + '</strong><small>' + rank.current.title + '</small></span>' +
          '</button>' +
        '</div>' +
      '</div>';

    applyTheme(getTheme());
    updateSoundButtons();

    container.querySelectorAll('[data-qz-theme-toggle]').forEach(function (b) {
      b.addEventListener('click', function () { toggleTheme(); });
    });
    container.querySelectorAll('[data-qz-sound-toggle]').forEach(function (b) {
      b.addEventListener('click', function () { toggleSound(); });
    });
    container.querySelectorAll('[data-open-stats], [data-open-profile]').forEach(function (b) {
      b.addEventListener('click', openStatsDrawer);
    });
    container.querySelectorAll('[data-open-mistakes]').forEach(function (b) {
      b.addEventListener('click', openMistakesDrawer);
    });
  }

  function openStatsDrawer() {
    const profile = getProfile();
    const rank = getRankInfo(profile.xp);
    const today = todayKey();

    const subjectRows = Object.values(global.QZData ? global.QZData.SUBJECTS : {}).map(function (sub) {
      const m = getSubjectMastery(sub.key);
      return (
        '<div class="qz-mastery-row">' +
          '<div class="qz-mastery-head"><span>' + sub.icon + ' <strong>' + escapeHtml(sub.name) + '</strong></span><span>' +
          (m.attempts > 0 ? m.accuracyPct + '% avg · ' + m.attempts + ' run' + (m.attempts === 1 ? '' : 's') : 'Not played yet') +
          '</span></div>' +
          '<div class="qz-bar-track"><span style="width:' + m.accuracyPct + '%;background:' + sub.color + '"></span></div>' +
        '</div>'
      );
    }).join('');

    const badgesHtml = ACHIEVEMENTS.map(function (ach) {
      const unlocked = profile.achievements.includes(ach.id);
      return (
        '<div class="qz-badge-tile' + (unlocked ? ' unlocked' : '') + '">' +
          '<span class="qz-badge-icon">' + ach.icon + '</span>' +
          '<div><strong>' + escapeHtml(ach.title) + '</strong><small>' + escapeHtml(ach.desc) + '</small></div>' +
        '</div>'
      );
    }).join('');

    const historyHtml = profile.history.length
      ? profile.history.slice(0, 8).map(function (h) {
          return (
            '<div class="qz-hist-row">' +
              '<div><strong>' + escapeHtml(h.title) + '</strong><small>' + formatDateShort(h.day) + ' · ' + escapeHtml(h.difficulty || h.mode) + '</small></div>' +
              '<span class="qz-hist-score">' + h.score + '/' + h.total + ' · ' + h.accuracy + '%</span>' +
            '</div>'
          );
        }).join('')
      : '<p class="qz-muted-note">Play your first quiz to start building your activity log!</p>';

    // Last 7 days activity dots
    const dayLabels = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const k = todayKey(d);
      const active = profile.lastActiveDay && dayDiff(k, profile.lastActiveDay) >= 0 && dayDiff(k, profile.lastActiveDay) < profile.streak;
      const doneDaily = !!profile.daily.days[k];
      dayLabels.push(
        '<div class="qz-week-dot' + (doneDaily ? ' daily-done' : active ? ' active' : '') + (k === today ? ' today' : '') + '">' +
          '<small>' + d.toLocaleDateString(undefined, { weekday: 'narrow' }) + '</small>' +
          '<span>' + (doneDaily ? '✓' : active ? '•' : '') + '</span>' +
        '</div>'
      );
    }

    const html =
      '<div class="qz-drawer-head">' +
        '<div><span class="qz-eyebrow">PLAYER PROGRESS</span><h2>' + rank.current.badge + ' Level ' + rank.current.level + ' · ' + escapeHtml(rank.current.title) + '</h2></div>' +
        '<button type="button" class="qz-icon-btn" data-qz-close aria-label="Close stats">✕</button>' +
      '</div>' +
      '<div class="qz-drawer-body">' +
        '<div class="qz-xp-card">' +
          '<div class="qz-xp-top"><strong>' + rank.xp + ' Total XP</strong><span>' + (rank.next ? (rank.next.minXp - rank.xp) + ' XP to Lv. ' + rank.next.level : 'Max Rank Reached!') + '</span></div>' +
          '<div class="qz-bar-track lg"><span style="width:' + rank.progressPct + '%"></span></div>' +
          '<div class="qz-name-row">' +
            '<label for="qzProfileName">Display name (leaderboards)</label>' +
            '<div class="qz-inline-form">' +
              '<input id="qzProfileName" maxlength="20" value="' + escapeHtml(getPlayerName()) + '" placeholder="Choose your nickname">' +
              '<button type="button" class="qz-btn secondary sm" id="qzSaveNameBtn">Save</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="qz-mini-stats">' +
          '<div class="qz-mini-stat"><strong>🔥 ' + profile.streak + 'd</strong><span>Streak (Best ' + profile.bestStreak + ')</span></div>' +
          '<div class="qz-mini-stat"><strong>❄️ ' + profile.streakFreezes + '</strong><span>Streak Freeze</span></div>' +
          '<div class="qz-mini-stat"><strong>🏆 ' + (profile.daily.played > 0 ? profile.daily.best + '/20' : '—') + '</strong><span>Best Daily</span></div>' +
          '<div class="qz-mini-stat"><strong>🎯 ' + profile.missed.length + '</strong><span>Weak Spots</span></div>' +
        '</div>' +
        '<div class="qz-week-strip">' + dayLabels.join('') + '</div>' +
        '<h3>Subject Mastery</h3>' +
        '<div class="qz-mastery-list">' + subjectRows + '</div>' +
        '<h3>Achievements (' + profile.achievements.length + '/' + ACHIEVEMENTS.length + ')</h3>' +
        '<div class="qz-badges-grid">' + badgesHtml + '</div>' +
        '<h3>Recent Runs</h3>' +
        '<div class="qz-history-list">' + historyHtml + '</div>' +
      '</div>';

    const modal = openModal(html, { drawer: true, label: 'Your QZ Progress and Achievements' });
    const saveBtn = modal.querySelector('#qzSaveNameBtn');
    const nameInput = modal.querySelector('#qzProfileName');
    if (saveBtn && nameInput) {
      saveBtn.addEventListener('click', function () {
        const saved = setPlayerName(nameInput.value);
        toast(saved ? 'Display name saved as "' + saved + '"' : 'Display name cleared', 'success');
      });
    }
  }

  function openMistakesDrawer() {
    const profile = getProfile();
    const items = profile.missed;
    const body = items.length
      ? (
        '<p class="qz-muted-note">Review questions you missed across QZ. Nail them in a practice drill and they clear automatically!</p>' +
        '<div class="qz-drawer-actions">' +
          '<button type="button" class="qz-btn primary" id="qzDrillMistakes">⚡ Drill All ' + items.length + ' Weak Spot' + (items.length === 1 ? '' : 's') + '</button>' +
        '</div>' +
        '<div class="qz-missed-list">' +
          items.map(function (m) {
            const sub = (global.QZData && global.QZData.SUBJECTS[m.subject]) || { shortName: 'General', icon: '🎯' };
            return (
              '<div class="qz-missed-item" data-missed-id="' + escapeHtml(m.id) + '">' +
                '<div class="qz-missed-top"><span class="qz-chip">' + sub.icon + ' ' + escapeHtml(sub.shortName) + '</span><button type="button" class="qz-link-btn" data-remove-missed="' + escapeHtml(m.id) + '">Remove</button></div>' +
                '<strong>' + escapeHtml(m.q) + '</strong>' +
                '<p class="qz-missed-ans">Correct answer: <em>' + escapeHtml(m.a[m.correct]) + '</em></p>' +
                (m.why ? '<p class="qz-missed-why">' + escapeHtml(m.why) + '</p>' : '') +
              '</div>'
            );
          }).join('') +
        '</div>'
      )
      : '<div class="qz-empty-box"><span>🎉</span><strong>No weak spots saved yet!</strong><p>Whenever you miss a question in any quiz, it is saved here so you can master it later.</p></div>';

    const html =
      '<div class="qz-drawer-head">' +
        '<div><span class="qz-eyebrow">MISTAKES BOOK</span><h2>🎯 Your Weak Spots (' + items.length + ')</h2></div>' +
        '<button type="button" class="qz-icon-btn" data-qz-close aria-label="Close mistakes">✕</button>' +
      '</div>' +
      '<div class="qz-drawer-body">' + body + '</div>';

    const modal = openModal(html, { drawer: true, label: 'Mistakes Book' });
    modal.querySelectorAll('[data-remove-missed]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeMissedQuestion(btn.getAttribute('data-remove-missed'));
        openMistakesDrawer();
      });
    });
    const drillBtn = modal.querySelector('#qzDrillMistakes');
    if (drillBtn) {
      drillBtn.addEventListener('click', function () {
        closeModal();
        const shuffled = shuffle(getProfile().missed);
        const host = document.getElementById('qzEngineMount') || document.querySelector('main');
        if (global.QZEngine && host) {
          global.scrollTo({ top: 0, behavior: 'smooth' });
          global.QZEngine.mount(host, {
            title: 'Weak Spots Redemption Drill',
            eyebrow: 'MISTAKES BOOK · UNTIMED PRACTICE',
            mode: 'mistakes',
            subject: 'mixed',
            difficulty: 'review',
            questions: shuffled,
            timerPerQ: 0,
            passingScore: 70,
            accent: '#e7c98b'
          });
        } else {
          location.href = './index.html?drill=mistakes';
        }
      });
    }
  }

  function getActiveSectionKey() {
    const path = (location.pathname || '').toLowerCase();
    if (/index\.html?$/.test(path) || path.endsWith('/')) return 'home';
    if (/web-daily/.test(path)) return 'web-daily';
    if (/explore/.test(path)) return 'explore';
    if (/daily\.html?$/.test(path)) return 'daily';
    if (/arenas|math|phyquiz|chemquiz|general|biology|tech/.test(path)) return 'arenas';
    if (/progress/.test(path)) return 'progress';
    if (/customquiz/.test(path)) return 'studio';
    if (/anscustom/.test(path)) return 'custom-play';
    return '';
  }

  function renderFooter(target) {
    let targets = [];
    if (target) {
      const el = resolveElement(target, 'qzFooter');
      if (el) targets = [el];
    } else if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
      targets = Array.prototype.slice.call(document.querySelectorAll('footer.qz-footer, #qzFooter'));
    }
    if (!targets.length) return;

    const year = new Date().getFullYear();
    const active = getActiveSectionKey();
    const act = function (k) { return active === k ? ' active' : ''; };

    const footerMarkup =
      '<div class="qz-footer-card">' +
        '<div class="qz-footer-top">' +
          '<div class="qz-footer-brand">' +
            '<span class="qz-footer-mark" aria-hidden="true">⚡</span>' +
            '<div class="qz-footer-brand-copy">' +
              '<strong>QZ Quiz Arena</strong>' +
              '<p>Fresh live quizzes pulled straight from the internet every day — play solo, master 10 arenas, or challenge friends with a 6-digit PIN.</p>' +
              '<span class="qz-footer-status-pill"><span class="qz-live-dot" aria-hidden="true"></span>LIVE WEB ENGINE · NO SIGN-UP</span>' +
            '</div>' +
          '</div>' +
          '<div class="qz-footer-ctas">' +
            '<a class="qz-btn primary sm" href="./web-daily.html">🌐 Today\'s Daily Web</a>' +
            '<a class="qz-btn gold sm" href="' + escapeHtml(getLiveUrlMode('host')) + '">⚡ Host Live Room</a>' +
          '</div>' +
        '</div>' +
        '<div class="qz-footer-nav-grid">' +
          '<div class="qz-footer-group">' +
            '<span class="qz-footer-group-label">Play &amp; Explore</span>' +
            '<nav class="qz-footer-pills" aria-label="Play &amp; Explore">' +
              '<a class="qz-footer-pill' + act('home') + '" href="./index.html">Home</a>' +
              '<a class="qz-footer-pill' + act('web-daily') + '" href="./web-daily.html">🌐 Daily Web</a>' +
              '<a class="qz-footer-pill' + act('explore') + '" href="./explore.html">📡 Explore Web</a>' +
              '<a class="qz-footer-pill' + act('daily') + '" href="./daily.html">✦ Daily &amp; Blitz</a>' +
              '<a class="qz-footer-pill' + act('arenas') + '" href="./arenas.html">🏛️ Arenas</a>' +
              '<a class="qz-footer-pill' + act('progress') + '" href="./progress.html">📈 Progress</a>' +
            '</nav>' +
          '</div>' +
          '<div class="qz-footer-group">' +
            '<span class="qz-footer-group-label">Create &amp; Share</span>' +
            '<nav class="qz-footer-pills" aria-label="Create &amp; Share">' +
              '<a class="qz-footer-pill' + act('studio') + '" href="./customquiz.html">🛠️ Quiz Studio</a>' +
              '<a class="qz-footer-pill' + act('custom-play') + '" href="./anscustom.html">🎟️ Custom Player</a>' +
              '<a class="qz-footer-pill accent-gold" href="' + escapeHtml(getLiveUrlMode('join')) + '">⚡ QZ Live PIN</a>' +
            '</nav>' +
          '</div>' +
        '</div>' +
        '<div class="qz-footer-bottom">' +
          '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px">' +
            '<span>© ' + year + ' QZ Quiz Arena · Fresh Live Web Quizzes</span>' +
            '<span class="qz-footer-sources">' +
              '<span class="qz-footer-src-tag">Wikipedia</span>' +
              '<span class="qz-footer-src-tag">NASA</span>' +
              '<span class="qz-footer-src-tag">Open Trivia DB</span>' +
              '<span class="qz-footer-src-tag">250+ Countries</span>' +
              '<span class="qz-footer-src-tag">Open Library</span>' +
            '</span>' +
          '</div>' +
          '<button type="button" class="qz-footer-topbtn" data-qz-top>↑ Back to top</button>' +
        '</div>' +
      '</div>';

    targets.forEach(function (el) {
      if (el.classList && typeof el.classList.add === 'function') {
        el.classList.add('qz-footer');
      }
      el.innerHTML = footerMarkup;
      const topBtn = el.querySelector('[data-qz-top]');
      if (topBtn && typeof topBtn.addEventListener === 'function') {
        topBtn.addEventListener('click', function () {
          if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
    });
  }

  // Initialize immediately
  applyTheme(getTheme());
  bindGlobalKeys();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', function () { renderFooter(); });
    } else {
      renderFooter();
    }
    if (typeof document.addEventListener === 'function') {
      document.addEventListener('qz:after-navigate', function () { renderFooter(); });
    }
  }

  global.QZ = {
    escapeHtml: escapeHtml,
    todayKey: todayKey,
    dayDiff: dayDiff,
    formatDateShort: formatDateShort,
    formatDateLong: formatDateLong,
    shuffle: shuffle,
    seededShuffle: seededShuffle,
    seededDailyItems: seededDailyItems,
    uid: uid,
    getProfile: getProfile,
    saveProfile: saveProfile,
    getRankInfo: getRankInfo,
    recordQuizRun: recordQuizRun,
    getSubjectMastery: getSubjectMastery,
    prioritizeUnseen: prioritizeUnseen,
    toggleBookmark: toggleBookmark,
    isBookmarked: isBookmarked,
    getPlayerId: getPlayerId,
    getPlayerName: getPlayerName,
    setPlayerName: setPlayerName,
    setNickname: setPlayerName,
    getDailyDateString: getDailyDateString,
    getRank: getRank,
    burstConfetti: burstConfetti,
    encodeDuelPayload: encodeDuelPayload,
    decodeDuelPayload: decodeDuelPayload,
    getDailyLocalBoard: getDailyLocalBoard,
    addDailyLocalScore: addDailyLocalScore,
    fetchOnlineDailyBoard: fetchOnlineDailyBoard,
    recordAnswerResult: recordAnswerResult,
    getMyQuizzes: getMyQuizzes,
    saveMyQuiz: saveMyQuiz,
    deleteMyQuiz: deleteMyQuiz,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    isSoundEnabled: isSoundEnabled,
    toggleSound: toggleSound,
    sound: sound,
    celebrateConfetti: celebrateConfetti,
    toast: toast,
    copyText: copyText,
    shareContent: shareContent,
    makeEmojiGrid: makeEmojiGrid,
    getShareBaseUrl: getShareBaseUrl,
    getLiveUrl: getLiveUrl,
    getLiveUrlMode: getLiveUrlMode,
    encodeQuizPayload: encodeQuizPayload,
    decodeQuizPayload: decodeQuizPayload,
    makeShareableQuizUrl: makeShareableQuizUrl,
    generateToken: generateToken,
    openModal: openModal,
    closeModal: closeModal,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    openStatsDrawer: openStatsDrawer,
    openMistakesDrawer: openMistakesDrawer,
    ACHIEVEMENTS: ACHIEVEMENTS
  };
})(window);

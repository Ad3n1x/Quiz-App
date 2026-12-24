/* QZ Daily Web Quiz Client — Bridges GitHub Actions Daily Worker Pack, Server Daily Worker API (/api/daily-quiz), and Live Browser Web-to-Quiz Engine */
(function (global) {
  'use strict';

  let cachedPackPromise = null;
  let lastLoadedMeta = null;

  function safeFetchJson(url, timeoutMs) {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 3500) : null;
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: { 'Accept': 'application/json' } })
      .then(function (r) {
        if (t) clearTimeout(t);
        if (!r.ok) return null;
        return r.json();
      })
      .catch(function () {
        if (t) clearTimeout(t);
        return null;
      });
  }

  function resolveApiBase() {
    if (global.QZ && typeof global.QZ.getLiveUrl === 'function') {
      try {
        const live = global.QZ.getLiveUrl();
        if (live && /^https?:\/\//i.test(live)) return live.replace(/\/+$/, '');
      } catch (e) {}
    }
    return '';
  }

  function normalizePackQuestions(list) {
    const gen = global.QZWebGen;
    const clean = gen && typeof gen.validateQuestionList === 'function'
      ? gen.validateQuestionList(list)
      : (list || []);
    return clean.map(function (q) {
      return {
        id: q.id,
        q: q.q,
        a: q.a.slice(),
        correct: q.correct,
        why: q.why || '',
        hint: q.hint || '',
        subject: q.subject || 'general',
        topic: q.topic || 'world',
        difficulty: q.difficulty || 'medium',
        source: q.source || null
      };
    });
  }

  function loadBundledStaticPack(topic, count) {
    return safeFetchJson('./data/daily-quiz-pack.json', 2000).then(function (bundle) {
      const gen = global.QZWebGen;
      if (!bundle || !gen) return null;
      const today = gen.utcDateKey();
      if (bundle.date !== today) return null;
      const candidate = (!topic || topic === 'mixed')
        ? bundle.mixed
        : (bundle.topics && bundle.topics[topic]);
      // Only accept verified live-web packs from the daily worker — never serve old static default vaults!
      if (!candidate || candidate.mode !== 'live-web' || !Array.isArray(candidate.questions) || !candidate.questions.length) return null;
      const qs = normalizePackQuestions(candidate.questions).slice(0, count || 10);
      if (!qs.length) return null;
      return {
        date: bundle.date,
        topic: topic || 'mixed',
        generatedAt: bundle.generatedAt || new Date().toISOString(),
        mode: 'live-web',
        sources: candidate.sources || bundle.sources || ['Live Web Daily Worker'],
        questions: qs,
        workerSource: 'bundled-live-worker'
      };
    });
  }

  function loadFromServerWorker(topic, count, refresh) {
    const base = resolveApiBase();
    const qs = '?topic=' + encodeURIComponent(topic || 'mixed') + '&count=' + encodeURIComponent(count || 10) + (refresh ? '&refresh=1' : '');
    const primary = base ? safeFetchJson(base + '/api/daily-quiz' + qs, 3200) : Promise.resolve(null);
    return primary.then(function (data) {
      if (data && data.mode !== 'curated-vault' && Array.isArray(data.questions) && data.questions.length) return data;
      // Also try relative /api/daily-quiz when hosted behind unified server
      return safeFetchJson('./api/daily-quiz' + qs, 2200);
    }).then(function (data) {
      if (!data || data.mode === 'curated-vault' || !Array.isArray(data.questions) || !data.questions.length) return null;
      const clean = normalizePackQuestions(data.questions);
      if (!clean.length) return null;
      return {
        date: data.date || (global.QZWebGen ? global.QZWebGen.utcDateKey() : ''),
        topic: data.topic || topic || 'mixed',
        generatedAt: data.generatedAt || new Date().toISOString(),
        mode: data.mode || 'live-web',
        sources: Array.isArray(data.sources) ? data.sources : ['Live Web Daily Worker'],
        questions: clean.slice(0, count || 10),
        workerSource: data.sourceWorker || 'server-live-worker'
      };
    });
  }

  function generateLiveInBrowser(topic, count, freshRandom) {
    const gen = global.QZWebGen;
    if (!gen) return Promise.resolve(null);
    return gen.generateDailyWebPack({
      topic: topic || 'mixed',
      count: count || (topic === 'mixed' ? 10 : 5),
      timeoutMs: 3500,
      freshRandom: !!freshRandom,
      avoidSeen: true,
      allowNetwork: true
    }).then(function (pack) {
      return {
        date: pack.date,
        topic: pack.topic,
        generatedAt: pack.generatedAt,
        mode: pack.mode,
        sources: pack.sources,
        questions: normalizePackQuestions(pack.questions),
        workerSource: pack.offline ? 'offline-web-preview' : 'live-browser-web',
        offline: !!pack.offline,
        offlineNotice: pack.offlineNotice || ''
      };
    });
  }

  function loadPack(opts) {
    const options = opts || {};
    const topic = options.topic || 'mixed';
    const count = Number(options.count) || (topic === 'mixed' ? 10 : 5);
    const freshRandom = !!options.freshRandom;

    if (!freshRandom && topic === 'mixed' && count === 10 && cachedPackPromise) {
      return cachedPackPromise;
    }

    const promise = (freshRandom
      ? loadFromServerWorker(topic, count, false).then(function (srv) {
          // For fresh random replay, always generate live unseen facts in browser so every click gives NEW questions!
          return generateLiveInBrowser(topic, count, true);
        })
      : loadBundledStaticPack(topic, count).then(function (bundled) {
          if (bundled && bundled.questions.length >= Math.min(5, count)) return bundled;
          return loadFromServerWorker(topic, count, false).then(function (srv) {
            if (srv && srv.questions.length >= Math.min(5, count)) return srv;
            return generateLiveInBrowser(topic, count, false);
          });
        })
    ).then(function (pack) {
      if (!pack || !pack.questions || !pack.questions.length) {
        return generateLiveInBrowser(topic, count, freshRandom);
      }
      lastLoadedMeta = {
        date: pack.date,
        mode: pack.mode,
        sources: pack.sources,
        count: pack.questions.length,
        workerSource: pack.workerSource,
        countdown: global.QZWebGen ? global.QZWebGen.formatUtcCountdown() : 'Refreshes daily at 00:00 UTC'
      };
      return pack;
    });

    if (!freshRandom && topic === 'mixed' && count === 10) {
      cachedPackPromise = promise;
    }
    return promise;
  }

  function getStatus() {
    const gen = global.QZWebGen;
    return Object.assign({
      date: gen ? gen.utcDateKey() : '',
      countdown: gen ? gen.formatUtcCountdown() : 'Refreshes daily at 00:00 UTC',
      sources: ['Wikipedia', 'On This Day', 'Open Trivia', 'NASA APOD'],
      topics: gen ? gen.TOPICS : []
    }, lastLoadedMeta || {});
  }

  global.QZDailyWeb = {
    loadPack: loadPack,
    getStatus: getStatus,
    getTopics: function () { return global.QZWebGen ? global.QZWebGen.TOPICS : []; }
  };
})(window);

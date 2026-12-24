/* QZ Web-to-Quiz Generator — Turns real daily internet knowledge (Wikipedia, On This Day, Open Trivia DB, NASA APOD) into fun, explained quizzes with source links. Works in both Browser and Node.js! */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QZWebGen = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TOPICS = [
    { key: 'mixed', label: 'Mixed Web', icon: '🌐', desc: 'Daily blend of Wikipedia discoveries, Today in History, Science, Geography & Tech.' },
    { key: 'science', label: 'Science & Space', icon: '🔬', desc: 'Fresh physics, chemistry, astronomy & NASA space facts from the web.' },
    { key: 'history', label: 'Today in History', icon: '📜', desc: 'Real historical milestones pulled from Wikipedia On This Day & world archives.' },
    { key: 'geography', label: 'World & Places', icon: '🌍', desc: 'Countries, capitals, rivers, mountains & world geography facts.' },
    { key: 'tech', label: 'Tech & Inventions', icon: '💻', desc: 'Computing, internet history, gadgets & breakthroughs that shaped the modern world.' },
    { key: 'nature', label: 'Nature & Life', icon: '🧬', desc: 'Animals, plants, ecosystems & human biology facts worth remembering.' },
    { key: 'africa', label: 'Nigeria & Africa', icon: '🇳🇬', desc: 'Fresh rotating facts on Nigeria and African history, geography, science & culture.' }
  ];

  // Zero static default question vaults — all questions are pulled live from the internet.
  const WEB_KNOWLEDGE_VAULT = [];

  const SEEN_STORAGE_KEY = 'qzWebSeenV1';

  function stripHtml(str) {
    return String(str || '')
      .replace(/<[^>]*>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function seededShuffle(arr, seedStr) {
    const copy = arr.slice();
    let seed = 2166136261;
    const s = String(seedStr || 'qz-web');
    for (let i = 0; i < s.length; i++) seed = Math.imul(seed ^ s.charCodeAt(i), 16777619) >>> 0;
    const rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function randomShuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function utcDateKey(d) {
    const dt = d ? new Date(d) : new Date();
    return dt.toISOString().slice(0, 10);
  }

  function formatUtcCountdown() {
    const now = new Date();
    const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
    const diffMs = Math.max(0, next.getTime() - now.getTime());
    const hrs = Math.floor(diffMs / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    if (hrs > 0) return 'New drop in ' + hrs + 'h ' + mins + 'm';
    return 'New drop in ' + Math.max(1, mins) + 'm';
  }

  function makeQuizItem(spec) {
    const opts = [String(spec.correct).trim(), ...(spec.wrong || []).map(w => String(w).trim())].filter(Boolean);
    // Deduplicate options
    const uniq = [];
    opts.forEach(function (o) {
      if (!uniq.some(u => u.toLowerCase() === o.toLowerCase())) uniq.push(o);
    });
    if (uniq.length < 4) return null;
    const four = uniq.slice(0, 4);
    const shuffled = spec.seed ? seededShuffle(four, spec.seed + '|' + spec.q) : randomShuffle(four);
    const correctIdx = shuffled.findIndex(o => o.toLowerCase() === String(spec.correct).trim().toLowerCase());
    if (correctIdx < 0) return null;
    return {
      id: spec.id || ('web-' + Math.abs(hashStr(spec.q)).toString(36)),
      q: String(spec.q).trim(),
      a: shuffled,
      correct: correctIdx,
      why: String(spec.why || '').trim(),
      hint: String(spec.hint || 'Think about what you just discovered!').trim(),
      subject: spec.subject || 'general',
      topic: spec.topic || 'world',
      difficulty: spec.difficulty || 'medium',
      source: spec.source && spec.source.url ? {
        label: String(spec.source.label || 'Web'),
        title: String(spec.source.title || 'Learn more').slice(0, 80),
        url: String(spec.source.url)
      } : null
    };
  }

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    return h;
  }

  function validateQuestionList(list) {
    const seenQ = new Set();
    const out = [];
    (list || []).forEach(function (item) {
      if (!item || !item.q || !Array.isArray(item.a) || item.a.length !== 4) return;
      const normQ = item.q.toLowerCase().replace(/\s+/g, ' ').trim();
      if (normQ.length < 12 || normQ.length > 210 || seenQ.has(normQ)) return;
      if (new Set(item.a.map(x => String(x).toLowerCase().trim())).size !== 4) return;
      if (!Number.isInteger(item.correct) || item.correct < 0 || item.correct > 3) return;
      seenQ.add(normQ);
      out.push({
        id: String(item.id || ('web-' + Math.abs(hashStr(normQ)).toString(36))),
        q: stripHtml(item.q),
        a: item.a.map(stripHtml),
        correct: item.correct,
        why: stripHtml(item.why || ''),
        hint: stripHtml(item.hint || ''),
        subject: item.subject || 'general',
        topic: item.topic || 'world',
        difficulty: item.difficulty || 'medium',
        source: item.source && item.source.url ? {
          label: stripHtml(item.source.label || 'Web'),
          title: stripHtml(item.source.title || 'Source'),
          url: String(item.source.url)
        } : null
      });
    });
    return out;
  }

  // --- Live Internet Fetcher 1: Wikipedia "On This Day" History Events ---
  async function fetchWikipediaOnThisDay(dateObj, timeoutMs) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const dayKey = utcDateKey(d);
    const url = 'https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/' + mm + '/' + dd;
    const data = await fetchJsonWithTimeout(url, timeoutMs || 5000);
    const events = Array.isArray(data && data.events) ? data.events : [];
    // Filter crisp, meaningful historical events with Wikipedia page links
    const clean = events.filter(function (ev) {
      return ev && typeof ev.year === 'number' && ev.year >= 1400 && ev.year <= 2024 &&
        ev.text && ev.text.length >= 40 && ev.text.length <= 220 &&
        ev.pages && ev.pages[0] && ev.pages[0].titles && ev.pages[0].content_urls;
    });
    if (!clean.length) return [];

    const chosen = seededShuffle(clean, 'otd-' + dayKey).slice(0, 8);
    const yearsPool = [...new Set(clean.map(e => e.year).filter(y => y >= 1450))];
    const out = [];

    chosen.forEach(function (ev, idx) {
      const page = ev.pages[0];
      const title = stripHtml(page.titles.normalized || page.titles.display || '');
      const wikiUrl = (page.content_urls.desktop && page.content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')));
      const text = stripHtml(ev.text);
      // Build year-based "On This Day" learning question when the event text is clear and self-contained
      const decoys = seededShuffle(
        yearsPool.filter(y => y !== ev.year && Math.abs(y - ev.year) >= 3 && Math.abs(y - ev.year) <= 65),
        'yr-' + ev.year + '-' + idx
      ).slice(0, 3).map(String);
      if (decoys.length === 3) {
        out.push(makeQuizItem({
          id: 'wiki-otd-' + mm + dd + '-' + ev.year + '-' + idx,
          topic: 'history',
          subject: 'general',
          difficulty: 'medium',
          q: 'On ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) + ' in which year did this happen: "' + (text.length > 125 ? text.slice(0, 122) + '…' : text) + '"',
          correct: String(ev.year),
          wrong: decoys,
          why: text + ' (' + ev.year + ')',
          hint: 'This happened on ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) + ' in ' + ev.year + '.',
          source: { label: 'Wikipedia · On This Day', title: title || 'Historical Event', url: wikiUrl }
        }));
      }

      // Also create a "Who/What was involved" question from the Wikipedia event page if extract is rich
      if (idx < 3 && title.length >= 3 && title.length <= 42) {
        const otherTitles = chosen
          .filter((o, oi) => oi !== idx && o.pages && o.pages[0] && o.pages[0].titles)
          .map(o => stripHtml(o.pages[0].titles.normalized))
          .filter(t => t && t.length >= 3 && t.length <= 42 && t.toLowerCase() !== title.toLowerCase());
        const uniqOther = [...new Set(otherTitles)].slice(0, 3);
        if (uniqOther.length === 3 && !text.toLowerCase().includes(title.toLowerCase())) {
          out.push(makeQuizItem({
            id: 'wiki-otd-ent-' + mm + dd + '-' + idx,
            topic: 'history',
            subject: 'general',
            difficulty: 'medium',
            q: 'On this day in ' + ev.year + ', which historical topic is connected to this event: "' + (text.length > 115 ? text.slice(0, 112) + '…' : text) + '"?',
            correct: title,
            wrong: uniqOther,
            why: text,
            hint: 'Pay close attention to the key people or places mentioned in the event.',
            source: { label: 'Wikipedia · On This Day', title: title, url: wikiUrl }
          }));
        }
      }
    });

    return validateQuestionList(out.filter(Boolean));
  }

  // --- Live Internet Fetcher 2: Wikipedia Random Educational Articles -> Real Reading Comprehension & Discovery Quizzes ---
  async function fetchWikipediaDiscoveries(topic, dateObj, timeoutMs) {
    const topicQueries = {
      science: ['physics', 'astronomy', 'chemistry', 'scientific discovery', 'planet', 'element (chemistry)'],
      history: ['historical event', 'ancient civilization', 'world heritage site', 'empire'],
      geography: ['country', 'mountain range', 'river', 'island', 'capital city'],
      tech: ['computing', 'invention', 'telecommunications', 'software engineering', 'spacecraft'],
      nature: ['mammal', 'bird', 'plant', 'ecosystem', 'marine biology'],
      africa: ['Nigeria', 'African history', 'geography of Africa', 'culture of Nigeria'],
      mixed: ['science', 'world geography', 'history', 'technology', 'nature']
    };
    const list = topicQueries[topic] || topicQueries.mixed;
    const dayKey = utcDateKey(dateObj);
    const searchTerm = seededShuffle(list, 'wsearch-' + topic + '-' + dayKey)[0];
    const url = 'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
      encodeURIComponent(searchTerm) +
      '&gsrnamespace=0&gsrlimit=14&prop=extracts|info&exintro=1&explaintext=1&inprop=url&format=json&origin=*';

    const data = await fetchJsonWithTimeout(url, timeoutMs || 5000);
    const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
    const usable = pages.filter(function (p) {
      const t = stripHtml(p && p.title);
      const ex = stripHtml(p && p.extract);
      if (!t || !ex) return false;
      if (/^(List of |Index of |Outline of |Timeline of |Category:|Portal:)/i.test(t)) return false;
      if (/\(disambiguation\)/i.test(t)) return false;
      if (t.length < 3 || t.length > 38 || ex.length < 75 || ex.length > 420) return false;
      return true;
    });

    if (usable.length < 4) return [];
    const items = seededShuffle(usable, 'wdisc-' + topic + '-' + dayKey);
    const out = [];
    const mappedTopic = topic === 'mixed' ? 'world' : topic;
    const subjMap = { science: 'physics', geography: 'general', tech: 'tech', nature: 'biology', history: 'general', africa: 'general' };

    for (let i = 0; i < Math.min(6, items.length - 3); i++) {
      const page = items[i];
      const title = stripHtml(page.title);
      const extract = stripHtml(page.extract);
      const firstSentence = (extract.match(/^[^.!?]{35,185}[.!?]/) || [extract.slice(0, 165)])[0].trim();
      const wikiUrl = page.fullurl || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')));

      // Case A: Title isn't leaked verbatim in first sentence -> "Which topic matches this real encyclopedia summary?"
      if (!firstSentence.toLowerCase().includes(title.toLowerCase())) {
        const decoys = [];
        for (let j = 0; j < items.length && decoys.length < 3; j++) {
          if (j === i) continue;
          const cand = stripHtml(items[j].title);
          if (cand && cand.toLowerCase() !== title.toLowerCase() && !decoys.some(x => x.toLowerCase() === cand.toLowerCase())) {
            decoys.push(cand);
          }
        }
        if (decoys.length === 3) {
          out.push(makeQuizItem({
            id: 'wiki-disc-' + topic + '-' + Math.abs(hashStr(title + dayKey)).toString(36),
            topic: mappedTopic,
            subject: subjMap[topic] || 'general',
            difficulty: 'medium',
            q: 'Which subject matches this real Wikipedia summary: "' + firstSentence + '"',
            correct: title,
            wrong: decoys,
            why: extract.slice(0, 260),
            hint: 'Read the key scientific, geographic, or historical clues in the sentence.',
            source: { label: 'Wikipedia', title: title, url: wikiUrl }
          }));
        }
      } else {
        // Case B: Title IS mentioned in first sentence -> create fill-in-the-blank definition cloze!
        const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const clozeSentence = firstSentence.replace(new RegExp(escaped, 'gi'), '_____');
        if (clozeSentence.includes('_____') && clozeSentence.length >= 35) {
          const decoys = [];
          for (let j = 0; j < items.length && decoys.length < 3; j++) {
            if (j === i) continue;
            const cand = stripHtml(items[j].title);
            if (cand && cand.toLowerCase() !== title.toLowerCase() && !decoys.some(x => x.toLowerCase() === cand.toLowerCase())) {
              decoys.push(cand);
            }
          }
          if (decoys.length === 3) {
            out.push(makeQuizItem({
              id: 'wiki-cloze-' + topic + '-' + Math.abs(hashStr(title + dayKey)).toString(36),
              topic: mappedTopic,
              subject: subjMap[topic] || 'general',
              difficulty: 'easy',
              q: 'Fill in the real Wikipedia fact: "' + clozeSentence + '"',
              correct: title,
              wrong: decoys,
              why: extract.slice(0, 260),
              hint: 'Look at the exact field or place described around the blank.',
              source: { label: 'Wikipedia', title: title, url: wikiUrl }
            }));
          }
        }
      }
    }

    return validateQuestionList(out.filter(Boolean));
  }

  // --- Live Internet Fetcher 3: Open Trivia DB (Keyless Educational Trivia API) ---
  async function fetchOpenTriviaWeb(topic, amount, timeoutMs) {
    const catMap = {
      science: [17, 18, 30],   // Science & Nature, Computers, Gadgets
      geography: [22],         // Geography
      history: [23],           // History
      tech: [18, 30],          // Computers, Gadgets
      nature: [27, 17],        // Animals, Science & Nature
      mixed: [9, 17, 22, 23, 27, 18]
    };
    const cats = catMap[topic] || catMap.mixed;
    const catId = cats[Math.floor(Math.random() * cats.length)];
    const count = Math.max(3, Math.min(12, Number(amount) || 8));
    const url = 'https://opentdb.com/api.php?amount=' + count + '&category=' + catId + '&type=multiple&encode=url3986';
    const data = await fetchJsonWithTimeout(url, timeoutMs || 5000);
    if (!data || data.response_code !== 0 || !Array.isArray(data.results)) return [];

    return validateQuestionList(data.results.map(function (r, idx) {
      const question = stripHtml(decodeURIComponent(r.question || ''));
      const correct = stripHtml(decodeURIComponent(r.correct_answer || ''));
      const wrong = (r.incorrect_answers || []).map(x => stripHtml(decodeURIComponent(x)));
      const cat = stripHtml(decodeURIComponent(r.category || 'General Knowledge'));
      return makeQuizItem({
        id: 'otdb-' + Math.abs(hashStr(question)).toString(36),
        topic: topic === 'mixed' ? cat.toLowerCase().replace(/[^a-z]+/g, '-') : topic,
        subject: cat.toLowerCase().includes('computer') ? 'tech' : cat.toLowerCase().includes('science') ? 'physics' : cat.toLowerCase().includes('geography') ? 'general' : 'general',
        difficulty: r.difficulty === 'hard' ? 'hard' : r.difficulty === 'easy' ? 'easy' : 'medium',
        q: question,
        correct: correct,
        wrong: wrong,
        why: 'Verified answer: ' + correct + '. Added to your ' + cat + ' learning notes!',
        hint: 'Category: ' + cat + ' · Difficulty: ' + (r.difficulty || 'medium'),
        source: { label: 'Open Trivia DB · ' + cat, title: 'Read more about ' + correct, url: 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(correct) }
      });
    }).filter(Boolean));
  }

  // --- Live Internet Fetcher 4: NASA Astronomy Picture of the Day ---
  async function fetchNasaApodQuestion(dateObj, timeoutMs) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const dayKey = utcDateKey(d);
    const url = 'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&date=' + encodeURIComponent(dayKey);
    const item = await fetchJsonWithTimeout(url, timeoutMs || 4500);
    if (!item || !item.title || !item.explanation || item.media_type !== 'image') return null;
    const title = stripHtml(item.title);
    const expl = stripHtml(item.explanation);
    if (title.length < 4 || title.length > 68 || expl.length < 60) return null;

    const decoys = ['Pillars of Creation (Eagle Nebula)', 'Andromeda Galaxy (M31)', 'Aurora Borealis over Iceland'];
    const wrong = decoys.filter(x => x.toLowerCase() !== title.toLowerCase());
    const q = makeQuizItem({
      id: 'nasa-apod-' + dayKey,
      topic: 'science',
      subject: 'physics',
      difficulty: 'medium',
      q: 'According to NASA’s Astronomy Picture of the Day for ' + dayKey + ', which real cosmic subject was featured?',
      correct: title,
      wrong: wrong,
      why: expl.slice(0, 260) + (expl.length > 260 ? '…' : ''),
      hint: 'Check the key astronomical structure mentioned in NASA’s description.',
      source: { label: 'NASA · APOD', title: title, url: item.url || ('https://apod.nasa.gov/apod/ap' + dayKey.slice(2).replace(/-/g, '') + '.html') }
    });
    return q;
  }

  function fetchJsonWithTimeout(url, timeoutMs) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 5000) : null;
    const headers = { 'Accept': 'application/json' };
    if (typeof window === 'undefined') {
      headers['User-Agent'] = 'QZ-DailyQuizWorker/1.0 (https://github.com/Ad3n1x/Quiz-App)';
    }
    return fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: headers })
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .catch(function (err) {
        if (timer) clearTimeout(timer);
        throw err;
      });
  }

  function getSeenIds() {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  }

  function rememberSeenIds(ids) {
    if (typeof localStorage === 'undefined') return;
    try {
      const merged = [...getSeenIds()];
      (ids || []).forEach(function (id) {
        const idx = merged.indexOf(id);
        if (idx !== -1) merged.splice(idx, 1);
        merged.push(id);
      });
      localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(merged.slice(-180)));
    } catch (e) {}
  }

  // --- Curated Web Vault Selector (Anti-Repetition + Daily Seeded Rotation) ---
  function getCuratedVaultQuestions(topic, count, dateKey, opts) {
    const t = topic || 'mixed';
    const seen = new Set(opts && opts.avoidSeen ? getSeenIds() : []);
    let pool = t === 'mixed'
      ? WEB_KNOWLEDGE_VAULT
      : WEB_KNOWLEDGE_VAULT.filter(item => item.topic === t);

    if (!pool.length) pool = WEB_KNOWLEDGE_VAULT;

    const seedPrefix = (opts && opts.freshRandom ? String(Date.now()) + '-' + Math.random() : String(dateKey || utcDateKey()));
    const shuffled = opts && opts.freshRandom ? randomShuffle(pool) : seededShuffle(pool, seedPrefix + '-' + t);
    const unseen = shuffled.filter(item => !seen.has(item.id));
    const ordered = unseen.concat(shuffled.filter(item => seen.has(item.id)));

    const built = ordered.map(function (raw) {
      return makeQuizItem({
        id: raw.id + '-' + seedPrefix.slice(0, 8),
        topic: raw.topic,
        subject: raw.topic === 'science' ? 'physics' : raw.topic === 'tech' ? 'tech' : raw.topic === 'nature' ? 'biology' : 'general',
        difficulty: 'medium',
        q: raw.q,
        correct: raw.correct,
        wrong: raw.wrong,
        why: raw.why,
        hint: raw.hint,
        source: raw.source,
        seed: opts && opts.freshRandom ? null : seedPrefix
      });
    }).filter(Boolean);

    return validateQuestionList(built).slice(0, Math.max(1, Number(count) || 10));
  }

  // --- Build a Daily Web Pack (used by Node Worker, Backend Server, and Browser Client!) ---
  async function generateDailyWebPack(options) {
    const opts = options || {};
    const dateObj = opts.date ? new Date(opts.date) : new Date();
    const dayKey = utcDateKey(dateObj);
    const topic = opts.topic || 'mixed';
    const targetCount = Math.max(3, Math.min(15, Number(opts.count) || 10));
    const timeoutMs = Number(opts.timeoutMs) || 4500;
    const allowNetwork = opts.allowNetwork !== false;
    const sourcesUsed = [];

    let liveQuestions = [];

    if (allowNetwork) {
      const tasks = [];
      if (topic === 'mixed' || topic === 'history') {
        tasks.push(fetchWikipediaOnThisDay(dateObj, timeoutMs).then(qs => {
          if (qs.length) sourcesUsed.push('Wikipedia On This Day');
          return qs;
        }).catch(() => []));
      }
      if (topic === 'mixed' || ['science', 'history', 'geography', 'tech', 'nature', 'africa'].includes(topic)) {
        const wikiTopic = topic === 'mixed'
          ? seededShuffle(['science', 'geography', 'tech', 'nature', 'history'], 'mixwt-' + dayKey)[0]
          : topic;
        tasks.push(fetchWikipediaDiscoveries(wikiTopic, dateObj, timeoutMs).then(qs => {
          if (qs.length) sourcesUsed.push('Wikipedia Live');
          return qs;
        }).catch(() => []));
      }
      if (topic !== 'africa') {
        tasks.push(fetchOpenTriviaWeb(topic, Math.max(6, targetCount), timeoutMs).then(qs => {
          if (qs.length) sourcesUsed.push('Open Trivia DB');
          return qs;
        }).catch(() => []));
      }
      if (topic === 'mixed' || topic === 'science') {
        tasks.push(fetchNasaApodQuestion(dateObj, timeoutMs).then(q => {
          if (q) { sourcesUsed.push('NASA APOD'); return [q]; }
          return [];
        }).catch(() => []));
      }

      const chunks = await Promise.all(tasks);
      liveQuestions = chunks.flat();
    }

    // Combine live internet questions (prioritized!) + web-referenced curated vault for guaranteed full, balanced, educational quiz
    const combined = validateQuestionList(liveQuestions);
    const seen = new Set(opts.avoidSeen ? getSeenIds() : []);

    const liveOrdered = opts.freshRandom ? randomShuffle(combined) : seededShuffle(combined, 'live-' + dayKey + '-' + topic);
    const picked = [];
    const seenPrompts = new Set();

    liveOrdered.forEach(function (q) {
      if (picked.length >= targetCount) return;
      const k = q.q.toLowerCase();
      if (seenPrompts.has(k)) return;
      seenPrompts.add(k);
      picked.push(q);
    });

    // 100% live internet questions — zero static default questions.

    // Ensure crisp topic mix when topic === 'mixed'
    const finalQuestions = opts.freshRandom ? randomShuffle(picked) : seededShuffle(picked, 'final-' + dayKey + '-' + topic);

    return {
      date: dayKey,
      topic: topic,
      generatedAt: new Date().toISOString(),
      mode: liveQuestions.length > 0 ? 'live-web' : 'offline-notice',
      offline: liveQuestions.length === 0,
      offlineNotice: liveQuestions.length === 0 ? 'Live web feeds are temporarily unreachable. Please retry in a moment!' : '',
      sources: [...new Set(sourcesUsed)],
      questions: finalQuestions.slice(0, targetCount)
    };
  }

  return {
    TOPICS: TOPICS,
    WEB_KNOWLEDGE_VAULT: WEB_KNOWLEDGE_VAULT,
    utcDateKey: utcDateKey,
    formatUtcCountdown: formatUtcCountdown,
    makeQuizItem: makeQuizItem,
    validateQuestionList: validateQuestionList,
    fetchWikipediaOnThisDay: fetchWikipediaOnThisDay,
    fetchWikipediaDiscoveries: fetchWikipediaDiscoveries,
    fetchOpenTriviaWeb: fetchOpenTriviaWeb,
    fetchNasaApodQuestion: fetchNasaApodQuestion,
    getCuratedVaultQuestions: getCuratedVaultQuestions,
    generateDailyWebPack: generateDailyWebPack,
    rememberSeenIds: rememberSeenIds,
    getSeenIds: getSeenIds
  };
});

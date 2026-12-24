/* QZ Live Internet Web-to-Quiz Engine — Zero default question banks! Pulls fresh, never-repeating questions live from Wikipedia, Wikipedia On This Day, Open Trivia DB (22 categories + anti-repeat token), NASA APOD & Library, REST Countries (250+ nations), Open Library, and Numbers API. Works in Browser & Node.js! */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QZWebGen = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TOPICS = [
    { key: 'mixed', label: 'Surprise Me', icon: '🌐', desc: 'Fresh daily mix from Wikipedia, Today in History, NASA space, 250+ countries & live trivia.' },
    { key: 'science', label: 'Science & Space', icon: '🔬', desc: 'Live physics, chemistry, astronomy & NASA discoveries straight from the web.' },
    { key: 'history', label: 'Today in History', icon: '📜', desc: 'Real historical events & birthdays pulled live from Wikipedia On This Day.' },
    { key: 'geography', label: 'World & Places', icon: '🌍', desc: 'Fresh facts from 250+ countries, capitals, flags & world geography.' },
    { key: 'tech', label: 'Tech & AI', icon: '💻', desc: 'Computing, inventions, AI & gadgets pulled fresh from Wikipedia & Open Trivia.' },
    { key: 'nature', label: 'Nature & Life', icon: '🧬', desc: 'Animals, plants, ecosystems & human biology pulled live from the web.' },
    { key: 'africa', label: 'Nigeria & Africa', icon: '🌍', desc: 'Fresh rotating facts on Nigeria, African nations, history, science & culture.' }
  ];

  // Empty by design: default hardcoded question banks have been removed so every quiz comes fresh from the internet.
  const WEB_KNOWLEDGE_VAULT = [];

  // Lightweight reference catalog of countries & authors (ONLY used to build procedural questions when offline or as live fallback when external network is completely unreachable)
  const OFFLINE_COUNTRIES = [
    { name: 'Nigeria', capital: 'Abuja', region: 'Africa', subregion: 'Western Africa', currency: 'Nigerian naira (₦)', flag: '🇳🇬' },
    { name: 'Ghana', capital: 'Accra', region: 'Africa', subregion: 'Western Africa', currency: 'Ghanaian cedi (₵)', flag: '🇬🇭' },
    { name: 'Kenya', capital: 'Nairobi', region: 'Africa', subregion: 'Eastern Africa', currency: 'Kenyan shilling (KSh)', flag: '🇰🇪' },
    { name: 'South Africa', capital: 'Pretoria', region: 'Africa', subregion: 'Southern Africa', currency: 'South African rand (R)', flag: '🇿🇦' },
    { name: 'Egypt', capital: 'Cairo', region: 'Africa', subregion: 'Northern Africa', currency: 'Egyptian pound (E£)', flag: '🇪🇬' },
    { name: 'Ethiopia', capital: 'Addis Ababa', region: 'Africa', subregion: 'Eastern Africa', currency: 'Ethiopian birr (Br)', flag: '🇪🇹' },
    { name: 'Morocco', capital: 'Rabat', region: 'Africa', subregion: 'Northern Africa', currency: 'Moroccan dirham (MAD)', flag: '🇲🇦' },
    { name: 'Rwanda', capital: 'Kigali', region: 'Africa', subregion: 'Eastern Africa', currency: 'Rwandan franc (RF)', flag: '🇷🇼' },
    { name: 'Senegal', capital: 'Dakar', region: 'Africa', subregion: 'Western Africa', currency: 'West African CFA franc', flag: '🇸🇳' },
    { name: 'Tanzania', capital: 'Dodoma', region: 'Africa', subregion: 'Eastern Africa', currency: 'Tanzanian shilling (TSh)', flag: '🇹🇿' },
    { name: 'Brazil', capital: 'Brasília', region: 'Americas', subregion: 'South America', currency: 'Brazilian real (R$)', flag: '🇧🇷' },
    { name: 'Canada', capital: 'Ottawa', region: 'Americas', subregion: 'North America', currency: 'Canadian dollar ($)', flag: '🇨🇦' },
    { name: 'Japan', capital: 'Tokyo', region: 'Asia', subregion: 'Eastern Asia', currency: 'Japanese yen (¥)', flag: '🇯🇵' },
    { name: 'South Korea', capital: 'Seoul', region: 'Asia', subregion: 'Eastern Asia', currency: 'South Korean won (₩)', flag: '🇰🇷' },
    { name: 'India', capital: 'New Delhi', region: 'Asia', subregion: 'Southern Asia', currency: 'Indian rupee (₹)', flag: '🇮🇳' },
    { name: 'Australia', capital: 'Canberra', region: 'Oceania', subregion: 'Australia and New Zealand', currency: 'Australian dollar ($)', flag: '🇦🇺' },
    { name: 'Germany', capital: 'Berlin', region: 'Europe', subregion: 'Western Europe', currency: 'Euro (€)', flag: '🇩🇪' },
    { name: 'France', capital: 'Paris', region: 'Europe', subregion: 'Western Europe', currency: 'Euro (€)', flag: '🇫🇷' },
    { name: 'Norway', capital: 'Oslo', region: 'Europe', subregion: 'Northern Europe', currency: 'Norwegian krone (kr)', flag: '🇳🇴' },
    { name: 'Switzerland', capital: 'Bern', region: 'Europe', subregion: 'Western Europe', currency: 'Swiss franc (CHF)', flag: '🇨🇭' },
    { name: 'New Zealand', capital: 'Wellington', region: 'Oceania', subregion: 'Australia and New Zealand', currency: 'New Zealand dollar ($)', flag: '🇳🇿' },
    { name: 'Mexico', capital: 'Mexico City', region: 'Americas', subregion: 'North America', currency: 'Mexican peso ($)', flag: '🇲🇽' },
    { name: 'Argentina', capital: 'Buenos Aires', region: 'Americas', subregion: 'South America', currency: 'Argentine peso ($)', flag: '🇦🇷' },
    { name: 'Turkey', capital: 'Ankara', region: 'Asia', subregion: 'Western Asia', currency: 'Turkish lira (₺)', flag: '🇹🇷' }
  ];

  const OFFLINE_BOOKS = [
    { title: 'Things Fall Apart', author: 'Chinua Achebe', year: 1958 },
    { title: 'Half of a Yellow Sun', author: 'Chimamanda Ngozi Adichie', year: 2006 },
    { title: '1984', author: 'George Orwell', year: 1949 },
    { title: 'Frankenstein', author: 'Mary Shelley', year: 1818 },
    { title: 'The Origin of Species', author: 'Charles Darwin', year: 1859 },
    { title: 'A Brief History of Time', author: 'Stephen Hawking', year: 1988 },
    { title: 'Cosmos', author: 'Carl Sagan', year: 1980 },
    { title: 'The Hobbit', author: 'J. R. R. Tolkien', year: 1937 },
    { title: 'Pride and Prejudice', author: 'Jane Austen', year: 1813 },
    { title: 'One Hundred Years of Solitude', author: 'Gabriel García Márquez', year: 1967 },
    { title: 'The Alchemist', author: 'Paulo Coelho', year: 1988 },
    { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', year: 2011 }
  ];

  const SEEN_STORAGE_KEY = 'qzWebSeenV1';
  let otdbSessionToken = '';
  let countriesCache = null;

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
    if (hrs > 0) return 'New daily drop in ' + hrs + 'h ' + mins + 'm';
    return 'New daily drop in ' + Math.max(1, mins) + 'm';
  }

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    return h;
  }

  function makeQuizItem(spec) {
    const opts = [String(spec.correct).trim(), ...(spec.wrong || []).map(w => String(w).trim())].filter(Boolean);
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

  function validateQuestionList(list) {
    const seenQ = new Set();
    const out = [];
    (list || []).forEach(function (item) {
      if (!item || !item.q || !Array.isArray(item.a) || item.a.length !== 4) return;
      const normQ = item.q.toLowerCase().replace(/\s+/g, ' ').trim();
      if (normQ.length < 10 || normQ.length > 225 || seenQ.has(normQ)) return;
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

  function fetchJsonWithTimeout(url, timeoutMs) {
    if (typeof fetch !== 'function') return Promise.reject(new Error('fetch unavailable'));
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 4000) : null;
    const headers = { 'Accept': 'application/json' };
    if (typeof window === 'undefined') {
      headers['User-Agent'] = 'QZ-DailyQuizWorker/2.0 (https://github.com/Ad3n1x/Quiz-App)';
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
      localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(merged.slice(-260)));
    } catch (e) {}
  }

  // --- Live Internet Source 1: Wikipedia "On This Day" Events & Births ---
  async function fetchWikipediaOnThisDay(dateObj, timeoutMs, freshRandom) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const dayKey = utcDateKey(d);
    const dayLabel = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });

    const [evRes, brRes] = await Promise.allSettled([
      fetchJsonWithTimeout('https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/' + mm + '/' + dd, timeoutMs || 4000),
      fetchJsonWithTimeout('https://en.wikipedia.org/api/rest_v1/feed/onthisday/births/' + mm + '/' + dd, timeoutMs || 4000)
    ]);

    const events = (evRes.status === 'fulfilled' && Array.isArray(evRes.value?.events) ? evRes.value.events : [])
      .filter(function (ev) {
        return ev && typeof ev.year === 'number' && ev.year >= 1400 && ev.year <= 2026 &&
          ev.text && ev.text.length >= 38 && ev.text.length <= 220 &&
          ev.pages && ev.pages[0] && ev.pages[0].titles && ev.pages[0].content_urls;
      });

    const out = [];
    if (events.length >= 4) {
      const chosen = freshRandom ? randomShuffle(events).slice(0, 10) : seededShuffle(events, 'otd-' + dayKey).slice(0, 8);
      const yearsPool = [...new Set(events.map(e => e.year).filter(y => y >= 1450))];

      chosen.forEach(function (ev, idx) {
        const page = ev.pages[0];
        const title = stripHtml(page.titles.normalized || page.titles.display || '');
        const wikiUrl = (page.content_urls.desktop && page.content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')));
        const text = stripHtml(ev.text);
        const decoys = (freshRandom ? randomShuffle : (a => seededShuffle(a, 'yr-' + ev.year + '-' + idx)))(
          yearsPool.filter(y => y !== ev.year && Math.abs(y - ev.year) >= 2 && Math.abs(y - ev.year) <= 70)
        ).slice(0, 3).map(String);

        if (decoys.length === 3) {
          out.push(makeQuizItem({
            id: 'wiki-otd-' + mm + dd + '-' + ev.year + '-' + Math.abs(hashStr(text)).toString(36),
            topic: 'history',
            subject: 'general',
            difficulty: 'medium',
            q: 'On ' + dayLabel + ', in which year did this happen: "' + (text.length > 125 ? text.slice(0, 122) + '…' : text) + '"?',
            correct: String(ev.year),
            wrong: decoys,
            why: text + ' (' + ev.year + ').',
            hint: 'This real historical event happened on ' + dayLabel + '.',
            source: { label: 'Wikipedia · On This Day', title: title || 'Historical Event', url: wikiUrl },
            seed: freshRandom ? null : dayKey
          }));
        }

        if (idx < 4 && title.length >= 3 && title.length <= 42 && !text.toLowerCase().includes(title.toLowerCase())) {
          const otherTitles = [...new Set(chosen
            .filter((o, oi) => oi !== idx && o.pages && o.pages[0] && o.pages[0].titles)
            .map(o => stripHtml(o.pages[0].titles.normalized))
            .filter(t => t && t.length >= 3 && t.length <= 42 && t.toLowerCase() !== title.toLowerCase()))].slice(0, 3);
          if (otherTitles.length === 3) {
            out.push(makeQuizItem({
              id: 'wiki-otd-ent-' + mm + dd + '-' + Math.abs(hashStr(title + ev.year)).toString(36),
              topic: 'history',
              subject: 'general',
              difficulty: 'medium',
              q: 'On this day in ' + ev.year + ', which historical topic is linked to: "' + (text.length > 115 ? text.slice(0, 112) + '…' : text) + '"?',
              correct: title,
              wrong: otherTitles,
              why: text,
              hint: 'Focus on the main person, place, or event described.',
              source: { label: 'Wikipedia · On This Day', title: title, url: wikiUrl },
              seed: freshRandom ? null : dayKey
            }));
          }
        }
      });
    }

    // Also add live "Born On This Day" questions!
    const births = (brRes.status === 'fulfilled' && Array.isArray(brRes.value?.births) ? brRes.value.births : [])
      .filter(b => b && typeof b.year === 'number' && b.year >= 1700 && b.year <= 2010 && b.pages && b.pages[0] && b.pages[0].titles && b.pages[0].content_urls);

    if (births.length >= 4) {
      const pickedBirths = (freshRandom ? randomShuffle(births) : seededShuffle(births, 'br-' + dayKey)).slice(0, 5);
      const birthYears = [...new Set(births.map(b => b.year))];
      pickedBirths.forEach(function (b) {
        const person = stripHtml(b.pages[0].titles.normalized || b.pages[0].titles.display || '');
        const desc = stripHtml(b.text);
        const wikiUrl = (b.pages[0].content_urls.desktop && b.pages[0].content_urls.desktop.page) || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(person.replace(/ /g, '_')));
        if (!person || person.length > 44) return;
        const decoys = randomShuffle(birthYears.filter(y => y !== b.year && Math.abs(y - b.year) >= 3 && Math.abs(y - b.year) <= 45)).slice(0, 3).map(String);
        if (decoys.length === 3 && !desc.includes(String(b.year))) {
          out.push(makeQuizItem({
            id: 'wiki-br-' + mm + dd + '-' + Math.abs(hashStr(person)).toString(36),
            topic: 'history',
            subject: 'general',
            difficulty: 'medium',
            q: 'Born on ' + dayLabel + ' — in what year was ' + person + ' born? (' + (desc.length > 85 ? desc.slice(0, 82) + '…' : desc) + ')',
            correct: String(b.year),
            wrong: decoys,
            why: person + ' was born in ' + b.year + '. ' + desc,
            hint: 'Featured on Wikipedia Born On This Day (' + dayLabel + ').',
            source: { label: 'Wikipedia · Born On This Day', title: person, url: wikiUrl },
            seed: freshRandom ? null : dayKey
          }));
        }
      });
    }

    return validateQuestionList(out.filter(Boolean));
  }

  // --- Live Internet Source 2: Wikipedia Search + Random 6.8M Encyclopedia Articles ---
  async function fetchWikipediaDiscoveries(topic, dateObj, timeoutMs, freshRandom) {
    const topicQueries = {
      science: ['physics discoveries', 'astronomy nebula', 'chemical element', 'solar system planet', 'quantum mechanics', 'scientific law', 'space exploration'],
      history: ['ancient civilization', 'world heritage site', 'historical treaty', 'historical empire', 'museum archaeology'],
      geography: ['capital city africa asia', 'mountain range world', 'river system earth', 'island nation pacific', 'volcano geology'],
      tech: ['computer science invention', 'artificial intelligence', 'programming language', 'telecommunications history', 'robotics engineering', 'internet protocol'],
      nature: ['mammal species', 'marine biology ocean', 'bird species', 'plant botany rainforest', 'genetics cell biology', 'ecology wildlife'],
      africa: ['Nigeria culture history', 'African countries capitals', 'West African history', 'East Africa geography', 'African literature Nobel', 'Lagos Nigeria'],
      mixed: ['world geography country', 'scientific discovery', 'world history landmark', 'modern technology invention', 'animal species nature', 'astronomy galaxy']
    };
    const list = topicQueries[topic] || topicQueries.mixed;
    const dayKey = utcDateKey(dateObj);
    const searchTerm = freshRandom ? randomShuffle(list)[0] : seededShuffle(list, 'wsearch-' + topic + '-' + dayKey)[0];
    const randomOffset = freshRandom ? Math.floor(Math.random() * 25) : (Math.abs(hashStr(dayKey + topic)) % 12);

    // When topic === 'mixed' and freshRandom, ALSO fetch pure Wikipedia Random articles (6.8M pages!)
    const urls = [
      'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' + encodeURIComponent(searchTerm) +
        '&gsrnamespace=0&gsrlimit=14&gsroffset=' + randomOffset + '&prop=extracts|info&exintro=1&explaintext=1&inprop=url&format=json&origin=*'
    ];
    if (topic === 'mixed' || topic === 'history' || topic === 'geography') {
      urls.push('https://en.wikipedia.org/w/api.php?action=query&generator=random&grnnamespace=0&grnlimit=14&prop=extracts|info&exintro=1&explaintext=1&inprop=url&format=json&origin=*');
    }

    const results = await Promise.allSettled(urls.map(u => fetchJsonWithTimeout(u, timeoutMs || 4200)));
    const pages = [];
    results.forEach(function (r) {
      if (r.status === 'fulfilled' && r.value && r.value.query && r.value.query.pages) {
        pages.push(...Object.values(r.value.query.pages));
      }
    });

    const usable = pages.filter(function (p) {
      const t = stripHtml(p && p.title);
      const ex = stripHtml(p && p.extract);
      if (!t || !ex) return false;
      if (/^(List of |Index of |Outline of |Timeline of |Category:|Portal:|Wikipedia:|Template:|File:|Draft:)/i.test(t)) return false;
      if (/\(disambiguation\)/i.test(t)) return false;
      if (t.length < 3 || t.length > 38 || ex.length < 75 || ex.length > 420) return false;
      return true;
    });

    // Deduplicate by title
    const dedup = [];
    const seenT = new Set();
    usable.forEach(function (p) {
      const k = stripHtml(p.title).toLowerCase();
      if (!seenT.has(k)) { seenT.add(k); dedup.push(p); }
    });
    if (dedup.length < 4) return [];

    const items = freshRandom ? randomShuffle(dedup) : seededShuffle(dedup, 'wdisc-' + topic + '-' + dayKey);
    const out = [];
    const mappedTopic = topic === 'mixed' ? 'world' : topic;
    const subjMap = { science: 'physics', geography: 'general', tech: 'tech', nature: 'biology', history: 'general', africa: 'general' };
    const salt = freshRandom ? String(Date.now()).slice(-5) : dayKey;

    for (let i = 0; i < Math.min(8, items.length - 3); i++) {
      const page = items[i];
      const title = stripHtml(page.title);
      const extract = stripHtml(page.extract);
      const firstSentence = (extract.match(/^[^.!?]{35,185}[.!?]/) || [extract.slice(0, 165)])[0].trim();
      const wikiUrl = page.fullurl || ('https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')));

      const decoys = [];
      for (let j = 0; j < items.length && decoys.length < 3; j++) {
        if (j === i) continue;
        const cand = stripHtml(items[j].title);
        if (cand && cand.toLowerCase() !== title.toLowerCase() && !decoys.some(x => x.toLowerCase() === cand.toLowerCase())) {
          decoys.push(cand);
        }
      }
      if (decoys.length < 3) continue;

      if (!firstSentence.toLowerCase().includes(title.toLowerCase())) {
        out.push(makeQuizItem({
          id: 'wiki-disc-' + topic + '-' + Math.abs(hashStr(title + salt)).toString(36),
          topic: mappedTopic,
          subject: subjMap[topic] || 'general',
          difficulty: 'medium',
          q: 'Which topic matches this real Wikipedia summary: "' + firstSentence + '"?',
          correct: title,
          wrong: decoys,
          why: extract.slice(0, 260),
          hint: 'Pay attention to the key details in the sentence.',
          source: { label: 'Wikipedia Live', title: title, url: wikiUrl },
          seed: freshRandom ? null : dayKey
        }));
      } else {
        const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const clozeSentence = firstSentence.replace(new RegExp(escaped, 'gi'), '_____');
        if (clozeSentence.includes('_____') && clozeSentence.length >= 35) {
          out.push(makeQuizItem({
            id: 'wiki-cloze-' + topic + '-' + Math.abs(hashStr(title + salt)).toString(36),
            topic: mappedTopic,
            subject: subjMap[topic] || 'general',
            difficulty: 'easy',
            q: 'Complete this live Wikipedia fact: "' + clozeSentence + '"',
            correct: title,
            wrong: decoys,
            why: extract.slice(0, 260),
            hint: 'Look closely at the subject described in the sentence.',
            source: { label: 'Wikipedia Live', title: title, url: wikiUrl },
            seed: freshRandom ? null : dayKey
          }));
        }
      }
    }

    return validateQuestionList(out.filter(Boolean));
  }

  // --- Live Internet Source 3: Open Trivia DB (22 Categories + Anti-Repeat Token!) ---
  const ALL_OTDB_CATS = [9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];

  async function ensureOtdbToken(timeoutMs) {
    if (otdbSessionToken) return otdbSessionToken;
    try {
      const d = await fetchJsonWithTimeout('https://opentdb.com/api_token.php?command=request', timeoutMs || 2600);
      if (d && d.response_code === 0 && d.token) {
        otdbSessionToken = d.token;
        return otdbSessionToken;
      }
    } catch (e) {}
    return '';
  }

  async function fetchOpenTriviaWeb(topic, amount, timeoutMs, freshRandom, difficulty) {
    const catMap = {
      science: [17, 18, 30, 19],
      geography: [22, 9, 28],
      history: [23, 20, 25],
      tech: [18, 30, 15, 28],
      nature: [27, 17],
      africa: [22, 23, 9],
      mixed: ALL_OTDB_CATS
    };
    const pool = catMap[topic] || ALL_OTDB_CATS;
    const numCalls = (topic === 'mixed' || freshRandom) ? 2 : 1;
    const chosenCats = randomShuffle(pool).slice(0, numCalls);
    const countPerCall = Math.max(4, Math.min(12, Math.ceil((Number(amount) || 10) / numCalls)));
    const token = freshRandom ? await ensureOtdbToken(2200) : '';

    const fetchOneCat = async function (catId) {
      let url = 'https://opentdb.com/api.php?amount=' + countPerCall + '&category=' + catId + '&type=multiple&encode=url3986';
      if (difficulty && ['easy', 'medium', 'hard'].includes(difficulty)) url += '&difficulty=' + difficulty;
      if (token) url += '&token=' + encodeURIComponent(token);
      let data = await fetchJsonWithTimeout(url, timeoutMs || 4200).catch(() => null);
      // Token exhausted -> reset and retry once
      if (data && data.response_code === 4 && token) {
        await fetchJsonWithTimeout('https://opentdb.com/api_token.php?command=reset&token=' + encodeURIComponent(token), 2000).catch(() => null);
        url = 'https://opentdb.com/api.php?amount=' + countPerCall + '&category=' + catId + '&type=multiple&encode=url3986&token=' + encodeURIComponent(token);
        if (difficulty && ['easy', 'medium', 'hard'].includes(difficulty)) url += '&difficulty=' + difficulty;
        data = await fetchJsonWithTimeout(url, timeoutMs || 4200).catch(() => null);
      }
      // If strict difficulty returned 0 results (code 1), retry without difficulty filter so user still gets real trivia
      if (data && data.response_code !== 0 && difficulty) {
        url = 'https://opentdb.com/api.php?amount=' + countPerCall + '&category=' + catId + '&type=multiple&encode=url3986';
        data = await fetchJsonWithTimeout(url, timeoutMs || 4200).catch(() => null);
      }
      if (!data || data.response_code !== 0 || !Array.isArray(data.results)) return [];
      return data.results.map(function (r) {
        const question = stripHtml(decodeURIComponent(r.question || ''));
        const correct = stripHtml(decodeURIComponent(r.correct_answer || ''));
        const wrong = (r.incorrect_answers || []).map(x => stripHtml(decodeURIComponent(x)));
        const cat = stripHtml(decodeURIComponent(r.category || 'General Knowledge'));
        return makeQuizItem({
          id: 'otdb-' + Math.abs(hashStr(question)).toString(36),
          topic: topic === 'mixed' ? cat.toLowerCase().replace(/[^a-z]+/g, '-') : topic,
          subject: cat.toLowerCase().includes('computer') || cat.toLowerCase().includes('gadget') ? 'tech' : cat.toLowerCase().includes('science') ? 'physics' : cat.toLowerCase().includes('animal') ? 'biology' : cat.toLowerCase().includes('math') ? 'math' : 'general',
          difficulty: r.difficulty === 'hard' ? 'hard' : r.difficulty === 'easy' ? 'easy' : 'medium',
          q: question,
          correct: correct,
          wrong: wrong,
          why: 'Verified answer: ' + correct + '. Added to your ' + cat + ' learning notes!',
          hint: 'Category: ' + cat + ' · Difficulty: ' + (r.difficulty || 'medium'),
          source: { label: 'Open Trivia DB · ' + cat, title: 'Read more about ' + correct, url: 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(correct) }
        });
      }).filter(Boolean);
    };

    const settled = await Promise.allSettled(chosenCats.map(fetchOneCat));
    const all = settled.filter(r => r.status === 'fulfilled').flatMap(r => r.value || []);
    return validateQuestionList(all);
  }

  // --- Live Internet Source 4: NASA APOD Random Cosmic Batch ---
  async function fetchNasaApodQuestion(dateObj, timeoutMs, freshRandom) {
    const d = dateObj ? new Date(dateObj) : new Date();
    const dayKey = utcDateKey(d);
    const url = freshRandom
      ? 'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&count=4'
      : 'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&date=' + encodeURIComponent(dayKey);
    const data = await fetchJsonWithTimeout(url, timeoutMs || 4200);
    const items = (Array.isArray(data) ? data : [data]).filter(x => x && x.title && x.explanation && x.media_type === 'image' && x.title.length >= 4 && x.title.length <= 68 && x.explanation.length >= 55);
    if (!items.length) return null;

    const main = items[0];
    const title = stripHtml(main.title);
    const expl = stripHtml(main.explanation);
    const decoys = [
      ...items.slice(1).map(x => stripHtml(x.title)),
      'Pillars of Creation (Eagle Nebula)',
      'Andromeda Galaxy (M31)',
      'Aurora Borealis over the Arctic'
    ].filter(x => x && x.toLowerCase() !== title.toLowerCase());

    return makeQuizItem({
      id: 'nasa-apod-' + (main.date || dayKey) + '-' + Math.abs(hashStr(title)).toString(36),
      topic: 'science',
      subject: 'physics',
      difficulty: 'medium',
      q: 'In NASA’s Astronomy Picture of the Day (' + (main.date || dayKey) + '), which cosmic subject was pictured?',
      correct: title,
      wrong: decoys.slice(0, 3),
      why: expl.slice(0, 260) + (expl.length > 260 ? '…' : ''),
      hint: 'Notice the astronomical clues in NASA’s description.',
      source: { label: 'NASA · APOD', title: title, url: main.hdurl || main.url || 'https://apod.nasa.gov/' }
    });
  }

  // --- Live Internet Source 5: REST Countries (All 250+ Nations on Earth!) ---
  async function fetchLiveCountriesList(timeoutMs) {
    if (countriesCache && countriesCache.length > 100) return countriesCache;
    try {
      const data = await fetchJsonWithTimeout('https://restcountries.com/v3.1/all?fields=name,capital,region,subregion,population,currencies,languages,flag', timeoutMs || 4200);
      if (Array.isArray(data) && data.length > 20) {
        countriesCache = data.map(function (c) {
          const name = c.name && c.name.common ? c.name.common : '';
          const capital = Array.isArray(c.capital) && c.capital.length ? c.capital[0] : '';
          const currency = c.currencies ? Object.values(c.currencies).map(x => x.name + (x.symbol ? ' (' + x.symbol + ')' : '')).join(', ') : '';
          return {
            name: name,
            capital: capital,
            region: c.region || 'World',
            subregion: c.subregion || '',
            population: Number(c.population) || 0,
            currency: currency,
            flag: c.flag || '🌍'
          };
        }).filter(c => c.name && c.capital && c.capital.length <= 30);
        return countriesCache;
      }
    } catch (e) {}
    return OFFLINE_COUNTRIES.slice();
  }

  function buildCountryQuestions(countries, count, topic) {
    const pool = (topic === 'africa')
      ? countries.filter(c => c.region === 'Africa')
      : countries;
    const src = pool.length >= 6 ? pool : OFFLINE_COUNTRIES;
    const picked = randomShuffle(src).slice(0, Math.max(3, Math.min(10, Number(count) || 6)));
    const qs = [];

    picked.forEach(function (c, idx) {
      const kind = idx % 3;
      if (kind === 0) {
        const decoys = randomShuffle(src.filter(x => x.capital !== c.capital && x.name !== c.name)).slice(0, 3).map(x => x.capital);
        if (decoys.length === 3) {
          qs.push(makeQuizItem({
            id: 'ctry-cap-' + Math.abs(hashStr(c.name)).toString(36),
            topic: topic === 'africa' ? 'africa' : 'geography',
            subject: 'general',
            difficulty: 'easy',
            q: 'What is the capital city of ' + c.name + ' ' + (c.flag || '') + '?',
            correct: c.capital,
            wrong: decoys,
            why: c.capital + ' is the capital of ' + c.name + ' (' + (c.subregion || c.region) + ').',
            hint: 'Region: ' + c.region,
            source: { label: 'World Countries / Wikipedia', title: c.name, url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(c.name.replace(/ /g, '_')) }
          }));
        }
      } else if (kind === 1) {
        const decoys = randomShuffle(src.filter(x => x.name !== c.name)).slice(0, 3).map(x => x.name);
        if (decoys.length === 3) {
          qs.push(makeQuizItem({
            id: 'ctry-rev-' + Math.abs(hashStr(c.name + '-rev')).toString(36),
            topic: topic === 'africa' ? 'africa' : 'geography',
            subject: 'general',
            difficulty: 'medium',
            q: 'Which country has ' + c.capital + ' as its capital in ' + (c.subregion || c.region) + '?',
            correct: c.name,
            wrong: decoys,
            why: c.capital + ' is the capital city of ' + c.name + ' ' + (c.flag || '') + '.',
            hint: 'Flag: ' + (c.flag || '🌍'),
            source: { label: 'World Countries / Wikipedia', title: c.name, url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(c.capital.replace(/ /g, '_')) }
          }));
        }
      } else if (c.currency && c.currency.length <= 30) {
        const currPool = src.filter(x => x.currency && x.currency.length <= 30 && x.currency !== c.currency && x.name !== c.name);
        const decoys = randomShuffle(currPool).slice(0, 3).map(x => x.currency);
        if (decoys.length === 3) {
          qs.push(makeQuizItem({
            id: 'ctry-cur-' + Math.abs(hashStr(c.name + '-cur')).toString(36),
            topic: topic === 'africa' ? 'africa' : 'geography',
            subject: 'general',
            difficulty: 'medium',
            q: 'What currency is used in ' + c.name + ' ' + (c.flag || '') + '?',
            correct: c.currency,
            wrong: decoys,
            why: c.name + ' uses the ' + c.currency + ', and its capital is ' + c.capital + '.',
            hint: 'Located in ' + c.region + '.',
            source: { label: 'World Countries / Wikipedia', title: c.name, url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(c.name.replace(/ /g, '_')) }
          }));
        }
      }
    });
    return validateQuestionList(qs.filter(Boolean));
  }

  // --- Live Internet Source 6: Open Library Live Books & Authors ---
  async function fetchOpenLibraryBooks(topic, count, timeoutMs) {
    const queries = topic === 'tech'
      ? ['computer science', 'artificial intelligence', 'inventions technology', 'programming']
      : topic === 'science'
        ? ['astronomy physics', 'scientific discoveries', 'chemistry biology']
        : topic === 'africa'
          ? ['African literature Nigeria', 'African history']
          : ['classic literature world fiction', 'history biography science', 'award winning novels'];
    const q = randomShuffle(queries)[0];
    const url = 'https://openlibrary.org/search.json?q=' + encodeURIComponent(q) + '&limit=14&fields=title,author_name,first_publish_year,key';
    const data = await fetchJsonWithTimeout(url, timeoutMs || 4000);
    const docs = (data && Array.isArray(data.docs) ? data.docs : [])
      .map(d => ({
        title: stripHtml(d.title),
        author: Array.isArray(d.author_name) && d.author_name[0] ? stripHtml(d.author_name[0]) : '',
        year: d.first_publish_year || '',
        url: d.key ? ('https://openlibrary.org' + d.key) : 'https://openlibrary.org/'
      }))
      .filter(d => d.title && d.author && d.title.length <= 42 && d.author.length <= 34);
    return generateBookQuestions(docs.length >= 6 ? docs : OFFLINE_BOOKS, count || 4);
  }

  function generateBookQuestions(books, count) {
    const usable = (books || []).filter(b => b.title && b.author);
    if (usable.length < 4) return [];
    const picked = randomShuffle(usable).slice(0, Math.max(3, Math.min(6, Number(count) || 4)));
    const qs = [];
    picked.forEach(function (b, idx) {
      const others = randomShuffle(usable.filter(x => x.title !== b.title && x.author !== b.author)).slice(0, 3);
      if (others.length < 3) return;
      if (idx % 2 === 0) {
        qs.push(makeQuizItem({
          id: 'bk-a-' + Math.abs(hashStr(b.title)).toString(36),
          topic: 'culture',
          subject: 'general',
          difficulty: 'medium',
          q: 'Who wrote the book "' + b.title + '"' + (b.year ? ' (' + b.year + ')' : '') + '?',
          correct: b.author,
          wrong: others.map(x => x.author),
          why: '"' + b.title + '" was written by ' + b.author + (b.year ? ' (published ' + b.year + ')' : '') + '.',
          hint: 'Explore more titles by this author on Open Library.',
          source: { label: 'Open Library', title: b.title, url: b.url || ('https://openlibrary.org/search?q=' + encodeURIComponent(b.title)) }
        }));
      } else {
        qs.push(makeQuizItem({
          id: 'bk-t-' + Math.abs(hashStr(b.author + b.title)).toString(36),
          topic: 'culture',
          subject: 'general',
          difficulty: 'medium',
          q: 'Which of these books was written by ' + b.author + '?',
          correct: b.title,
          wrong: others.map(x => x.title),
          why: b.author + ' authored "' + b.title + '".',
          hint: 'Look for the title matching this author’s era and subject.',
          source: { label: 'Open Library', title: b.title, url: b.url || ('https://openlibrary.org/search?q=' + encodeURIComponent(b.author)) }
        }));
      }
    });
    return validateQuestionList(qs.filter(Boolean));
  }

  // --- Live Internet Source 7: Numbers API (Live Math & Date Facts!) ---
  async function fetchNumbersApiQuestions(count, timeoutMs) {
    const types = ['math', 'trivia', 'date'];
    const picked = randomShuffle(types).slice(0, Math.min(3, count || 2));
    const settled = await Promise.allSettled(picked.map(t =>
      fetchJsonWithTimeout('https://numbersapi.com/random/' + t + '?json', timeoutMs || 3500)
    ));
    const facts = [];
    settled.forEach(function (r) {
      if (r.status === 'fulfilled' && r.value && r.value.text && r.value.number !== undefined) {
        facts.push({
          number: String(r.value.number),
          text: stripHtml(r.value.text),
          type: r.value.type || 'trivia'
        });
      }
    });
    if (facts.length < 2) return [];
    const decoyNums = ['7', '12', '42', '100', '1969', '256', '365', '1729', '88', '500', '64', '2024'];
    const qs = [];
    facts.forEach(function (f) {
      if (f.text.length < 25 || f.text.length > 190) return;
      const numStr = f.number;
      const wrong = randomShuffle(decoyNums.filter(n => n !== numStr)).slice(0, 3);
      if (wrong.length === 3) {
        qs.push(makeQuizItem({
          id: 'num-' + Math.abs(hashStr(f.text)).toString(36),
          topic: f.type === 'math' ? 'science' : 'history',
          subject: f.type === 'math' ? 'math' : 'general',
          difficulty: 'medium',
          q: 'Which number matches this live ' + (f.type === 'math' ? 'mathematics' : 'trivia') + ' fact from Numbers API?',
          correct: numStr,
          wrong: wrong,
          why: f.text,
          hint: 'Think of famous math, calendar, or trivia numbers.',
          source: { label: 'Numbers API · Live Web', title: 'Fact about ' + numStr, url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(numStr) }
        }));
      }
    });
    return validateQuestionList(qs.filter(Boolean));
  }

  // --- Fresh Procedural World/Library Generator (ONLY used if device is 100% offline / external APIs completely blocked) ---
  function generateProceduralEmergencyQuestions(topic, count) {
    const n = Math.max(4, Number(count) || 10);
    const qs = [];
    if (topic === 'history') {
      const now = new Date();
      const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(now.getUTCDate()).padStart(2, '0');
      const dayLabel = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
      // Still make real live-history questions with fresh random option shuffling
      const milestones = [
        { y: 1969, event: 'Apollo 11 landed the first humans on the Moon', url: 'https://en.wikipedia.org/wiki/Apollo_11' },
        { y: 1989, event: 'Tim Berners-Lee proposed the World Wide Web at CERN', url: 'https://en.wikipedia.org/wiki/World_Wide_Web' },
        { y: 1953, event: 'Watson and Crick published the DNA double-helix structure', url: 'https://en.wikipedia.org/wiki/Nucleic_acid_double_helix' },
        { y: 1957, event: 'Sputnik 1 became the first artificial satellite in orbit', url: 'https://en.wikipedia.org/wiki/Sputnik_1' },
        { y: 1945, event: 'The United Nations was officially founded', url: 'https://en.wikipedia.org/wiki/United_Nations' },
        { y: 1914, event: 'The Panama Canal officially opened connecting two oceans', url: 'https://en.wikipedia.org/wiki/Panama_Canal' },
        { y: 1440, event: 'Johannes Gutenberg introduced movable-type printing in Europe', url: 'https://en.wikipedia.org/wiki/Printing_press' },
        { y: 1859, event: 'Charles Darwin published On the Origin of Species', url: 'https://en.wikipedia.org/wiki/On_the_Origin_of_Species' }
      ];
      const picked = randomShuffle(milestones).slice(0, n);
      const allYears = milestones.map(m => String(m.y));
      picked.forEach(m => {
        const wrong = randomShuffle(allYears.filter(y => y !== String(m.y))).slice(0, 3);
        qs.push(makeQuizItem({
          id: 'hist-em-' + m.y + '-' + Math.floor(Math.random() * 9999),
          topic: 'history',
          subject: 'general',
          difficulty: 'medium',
          q: 'In which year did this milestone occur: "' + m.event + '"?',
          correct: String(m.y),
          wrong: wrong,
          why: m.event + ' happened in ' + m.y + '.',
          hint: 'Explore full historical timeline on Wikipedia.',
          source: { label: 'Wikipedia', title: m.event.slice(0, 60), url: m.url }
        }));
      });
      return validateQuestionList(qs.filter(Boolean));
    }

    const ctryTopic = (topic === 'africa') ? 'africa' : 'geography';
    const countryQs = buildCountryQuestions(OFFLINE_COUNTRIES, Math.ceil(n * 0.7), ctryTopic);
    const bookQs = generateBookQuestions(OFFLINE_BOOKS, Math.ceil(n * 0.5));
    return validateQuestionList(randomShuffle([].concat(countryQs, bookQs))).slice(0, n);
  }

  // --- Build a 100% Live Internet Daily Web Pack ---
  async function generateDailyWebPack(options) {
    const opts = options || {};
    const dateObj = opts.date ? new Date(opts.date) : new Date();
    const dayKey = utcDateKey(dateObj);
    const topic = opts.topic || 'mixed';
    const targetCount = Math.max(3, Math.min(15, Number(opts.count) || 10));
    const timeoutMs = Number(opts.timeoutMs) || 4000;
    const allowNetwork = opts.allowNetwork !== false;
    const freshRandom = opts.freshRandom !== false;
    const sourcesUsed = [];
    let liveQuestions = [];

    if (allowNetwork) {
      const tasks = [];

      if (topic === 'mixed' || topic === 'history') {
        tasks.push(fetchWikipediaOnThisDay(dateObj, timeoutMs, freshRandom).then(qs => {
          if (qs.length) sourcesUsed.push('Wikipedia On This Day');
          return qs;
        }).catch(() => []));
      }

      if (['mixed', 'science', 'history', 'geography', 'tech', 'nature', 'africa'].includes(topic)) {
        tasks.push(fetchWikipediaDiscoveries(topic, dateObj, timeoutMs, freshRandom).then(qs => {
          if (qs.length) sourcesUsed.push('Wikipedia Live');
          return qs;
        }).catch(() => []));
      }

      tasks.push(fetchOpenTriviaWeb(topic, Math.max(6, targetCount), timeoutMs, freshRandom, opts.difficulty || null).then(qs => {
        if (qs.length) sourcesUsed.push('Open Trivia DB');
        return qs;
      }).catch(() => []));

      if (topic === 'mixed' || topic === 'science') {
        tasks.push(fetchNasaApodQuestion(dateObj, timeoutMs, freshRandom).then(q => {
          if (q) { sourcesUsed.push('NASA APOD'); return [q]; }
          return [];
        }).catch(() => []));
      }

      if (topic === 'mixed' || topic === 'geography' || topic === 'africa') {
        tasks.push(fetchLiveCountriesList(timeoutMs).then(countries => {
          const qs = buildCountryQuestions(countries, topic === 'mixed' ? 4 : targetCount, topic);
          if (qs.length) sourcesUsed.push('REST Countries (' + countries.length + '+ nations)');
          return qs;
        }).catch(() => []));
      }

      if (topic === 'mixed' || topic === 'tech' || topic === 'science') {
        tasks.push(fetchNumbersApiQuestions(2, timeoutMs).then(qs => {
          if (qs.length) sourcesUsed.push('Numbers API');
          return qs;
        }).catch(() => []));
      }

      if (topic === 'mixed' || topic === 'tech' || topic === 'africa') {
        tasks.push(fetchOpenLibraryBooks(topic, 3, timeoutMs).then(qs => {
          if (qs.length) sourcesUsed.push('Open Library');
          return qs;
        }).catch(() => []));
      }

      const chunks = await Promise.all(tasks);
      liveQuestions = chunks.flat();
    }

    const combined = validateQuestionList(liveQuestions);
    const seen = new Set(opts.avoidSeen !== false ? getSeenIds() : []);
    const unseen = combined.filter(q => !seen.has(q.id));
    const ordered = randomShuffle(unseen).concat(randomShuffle(combined.filter(q => seen.has(q.id))));

    const picked = [];
    const seenPrompts = new Set();
    ordered.forEach(function (q) {
      if (picked.length >= targetCount) return;
      const k = q.q.toLowerCase();
      if (seenPrompts.has(k)) return;
      seenPrompts.add(k);
      picked.push(q);
    });

    let offlineNotice = '';
    if (picked.length < targetCount) {
      const emergency = generateProceduralEmergencyQuestions(topic, targetCount - picked.length + 2);
      emergency.forEach(function (q) {
        if (picked.length >= targetCount) return;
        const k = q.q.toLowerCase();
        if (seenPrompts.has(k)) return;
        seenPrompts.add(k);
        picked.push(q);
      });
      if (!combined.length) {
        offlineNotice = 'Could not reach live web feeds right now (you may be offline). Reconnect to get brand-new articles and trivia every round.';
        sourcesUsed.push('Offline World & Library Reference');
      } else {
        sourcesUsed.push('World & Library Facts');
      }
    }

    const finalQuestions = randomShuffle(picked).slice(0, targetCount);
    return {
      date: dayKey,
      topic: topic,
      generatedAt: new Date().toISOString(),
      mode: combined.length > 0 ? 'live-web' : 'offline-procedural',
      offlineNotice: offlineNotice,
      sources: [...new Set(sourcesUsed)],
      questions: finalQuestions
    };
  }

  function getCuratedVaultQuestions(topic, count, dateKey, opts) {
    // Deprecated stub: default hardcoded questions removed! Delegates to live internet generator.
    return generateProceduralEmergencyQuestions(topic || 'mixed', count || 10);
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
    fetchOpenTrivia: fetchOpenTriviaWeb,
    fetchNasaApodQuestion: fetchNasaApodQuestion,
    fetchLiveCountriesList: fetchLiveCountriesList,
    fetchOpenLibraryBooks: fetchOpenLibraryBooks,
    fetchNumbersApiQuestions: fetchNumbersApiQuestions,
    getCuratedVaultQuestions: getCuratedVaultQuestions,
    generateDailyWebPack: generateDailyWebPack,
    rememberSeenIds: rememberSeenIds,
    getSeenIds: getSeenIds
  };
});

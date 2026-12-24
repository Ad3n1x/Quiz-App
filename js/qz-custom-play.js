/* QZ Custom Quiz Player — Accepts shareable links (?q=), access tokens (?token=), or pasted URLs. */
(function (global) {
  'use strict';

  const QZ = global.QZ;
  const QZEngine = global.QZEngine;
  const esc = QZ.escapeHtml;
  const USED_KEY = 'qz-used-custom-tokens-v1';
  const BEST_KEY = 'qz-custom-bests-v1';

  function getMap(key) {
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; }
  }
  function setMap(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  async function lookupCloudToken(token) {
    const cfg = {
      apiKey: 'AIzaSyCbeI2bHtrcX4f8UzWoUBiyfN32ADNx8rw',
      authDomain: 'quiz-app-38f6c.firebaseapp.com',
      projectId: 'quiz-app-38f6c',
      storageBucket: 'quiz-app-38f6c.firebasestorage.app',
      messagingSenderId: '481790359196',
      appId: '1:481790359196:web:5d61ebf6f8bc754d0a9f59'
    };
    try {
      const timeout = new Promise(function (_, reject) {
        setTimeout(function () { reject(new Error('timeout')); }, 4500);
      });
      const task = (async function () {
        const [appMod, fsMod] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js')
        ]);
        const app = appMod.initializeApp(cfg, 'qz-play-' + Date.now());
        const db = fsMod.getFirestore(app);
        const col = fsMod.collection(db, 'quizzes');
        const snap = await fsMod.getDocs(fsMod.query(col, fsMod.where('token', '==', token)));
        if (snap.empty) return null;
        return snap.docs[0].data();
      })();
      return await Promise.race([task, timeout]);
    } catch (e) {
      return null;
    }
  }

  function extractEncodedFromInput(raw) {
    const str = String(raw || '').trim();
    if (!str) return null;
    try {
      if (/^https?:\/\//i.test(str) || str.includes('?q=')) {
        const url = new URL(str, location.href);
        const qParam = url.searchParams.get('q');
        if (qParam) return qParam;
      }
    } catch (e) {}
    if (str.startsWith('q=')) return str.slice(2);
    if (str.length > 40 && !/^QZ-/i.test(str) && !str.includes(' ')) return str;
    return null;
  }

  function normalizeToken(raw) {
    let t = String(raw || '').trim().toUpperCase();
    if (!t) return '';
    if (!t.startsWith('QZ-') && /^[A-Z0-9]{6,10}$/.test(t)) t = 'QZ-' + t;
    return t;
  }

  function mount(mainEl) {
    if (!mainEl) return;
    QZ.renderHeader(document.getElementById('qzHeader'), {
      backHref: './index.html',
      backLabel: 'Quiz Hub',
      brandSub: '/ CUSTOM QUIZ'
    });

    function showEntryScreen(initialMsg) {
      const myQuizzes = QZ.getMyQuizzes();
      const recentHtml = myQuizzes.length
        ? '<div class="qz-card qz-panel-pad" style="margin-top:18px">' +
            '<h3 style="margin:0 0 10px;font-size:1rem">⚡ Quizzes saved on this device</h3>' +
            '<div style="display:grid;gap:8px">' +
              myQuizzes.map(function (m) {
                return (
                  '<div class="qz-hist-row">' +
                    '<div><strong>' + esc(m.title) + '</strong><small>' + (m.questions ? m.questions.length : 0) + ' questions · ' + esc(m.token) + '</small></div>' +
                    '<button type="button" class="qz-btn primary sm" data-play-local-token="' + esc(m.token) + '">Play →</button>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>'
        : '';

      mainEl.innerHTML =
        '<div class="qz-shell-narrow">' +
          '<section class="qz-card qz-panel-pad" style="padding:clamp(22px,4vw,34px)">' +
            '<span class="qz-eyebrow"><span class="qz-dot"></span> YOUR NEXT CHALLENGE</span>' +
            '<h1 style="margin:10px 0 10px;font-size:clamp(2rem,5vw,3.4rem);letter-spacing:-.06em;line-height:1.02">Take a custom <span style="color:var(--accent)">quiz.</span></h1>' +
            '<p class="qz-muted" style="margin:0 0 22px;font-size:1rem">Paste a shared QZ quiz link <strong>or</strong> enter a creator’s access code (like <code>QZ-4F9A2C</code>) to jump straight in.</p>' +
            '<form id="qzTokenForm">' +
              '<label class="qz-field-label" for="qzTokenInput">QUIZ LINK OR ACCESS CODE</label>' +
              '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">' +
                '<input id="qzTokenInput" class="qz-input" style="flex:1;min-width:220px" placeholder="Paste link or enter QZ-XXXXXX" autocomplete="off" spellcheck="false" value="' + esc(initialMsg || '') + '">' +
                '<button type="submit" class="qz-btn primary" id="qzFindBtn">Open Quiz →</button>' +
              '</div>' +
              '<p class="qz-muted-note" style="margin-top:10px;font-size:.8rem">Tip: Shared direct links open automatically — paste the full URL here if your browser stripped it.</p>' +
              '<div id="qzEntryStatus" role="status" aria-live="polite" style="margin-top:12px;font-size:.9rem"></div>' +
            '</form>' +
          '</section>' +
          recentHtml +
          '<section class="qz-card qz-panel-pad" style="margin-top:18px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">' +
            '<div><strong>Want to challenge your friends?</strong><p class="qz-muted" style="margin:4px 0 0;font-size:.88rem">Build your own custom quiz in QZ Studio and share a link in seconds.</p></div>' +
            '<a class="qz-btn secondary" href="./customquiz.html">🛠️ Open Quiz Studio →</a>' +
          '</section>' +
        '</div>';

      mainEl.querySelector('#qzTokenForm').addEventListener('submit', function (e) {
        e.preventDefault();
        handleLookup(mainEl.querySelector('#qzTokenInput').value);
      });

      mainEl.querySelectorAll('[data-play-local-token]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          handleLookup(btn.getAttribute('data-play-local-token'));
        });
      });
    }

    function setStatus(msg, isErr) {
      const el = mainEl.querySelector('#qzEntryStatus');
      if (!el) return;
      el.innerHTML = '<span style="color:' + (isErr ? 'var(--err-line)' : 'var(--accent)') + ';font-weight:700">' + esc(msg) + '</span>';
    }

    async function handleLookup(rawValue) {
      const raw = String(rawValue || '').trim();
      if (!raw) {
        setStatus('Paste a QZ quiz link or enter an access code first.', true);
        return;
      }

      // 1. Try inline encoded link/payload
      const encoded = extractEncodedFromInput(raw);
      if (encoded) {
        const decoded = QZ.decodeQuizPayload(encoded);
        if (decoded && decoded.questions.length) {
          showQuizBrief(decoded, 'link-' + encoded.slice(0, 16));
          return;
        }
      }

      // 2. Try token lookup (local library first, then cloud Firestore)
      const token = normalizeToken(raw);
      setStatus('Looking up ' + token + '…', false);

      const localList = QZ.getMyQuizzes();
      const localMatch = localList.find(function (m) { return m.token === token; });
      if (localMatch && Array.isArray(localMatch.questions) && localMatch.questions.length) {
        showQuizBrief({
          title: localMatch.title,
          description: '',
          timerPerQ: 25,
          passingScore: 0,
          shuffleQuestions: false,
          shuffleOptions: false,
          oneTime: false,
          deadline: null,
          questions: localMatch.questions.map(function (q) {
            const opts = q.options || q.a || [];
            const cIdx = typeof q.correctIndex === 'number' ? q.correctIndex : Math.max(0, opts.indexOf(q.solution));
            return { id: q.id || QZ.uid('cq_'), question: q.question || q.q, options: opts, correctIndex: cIdx, solution: opts[cIdx], explanation: q.explanation || q.why || '' };
          })
        }, token);
        return;
      }

      const cloud = await lookupCloudToken(token);
      if (!cloud) {
        setStatus('We couldn’t find a quiz for "' + token + '". Check the code, or ask the creator to send you their direct QZ shareable link.', true);
        return;
      }

      if (!Array.isArray(cloud.questions) || !cloud.questions.length) {
        setStatus('This quiz doesn’t have any questions yet.', true);
        return;
      }
      if (cloud.deadline) {
        const dl = new Date(cloud.deadline);
        if (!Number.isNaN(dl.getTime()) && Date.now() > dl.getTime()) {
          setStatus('This quiz expired on ' + dl.toLocaleDateString() + ' and can no longer be taken.', true);
          return;
        }
      }
      const usedMap = getMap(USED_KEY);
      if (cloud.oneTime && (cloud.used || usedMap[token])) {
        setStatus('This quiz allows only one attempt and has already been completed.', true);
        return;
      }

      showQuizBrief({
        title: cloud.title || 'Custom Quiz',
        description: cloud.description || '',
        timerPerQ: Number(cloud.timerPerQ) || 0,
        passingScore: Number(cloud.passingScore) || 0,
        shuffleQuestions: !!cloud.shuffleQuestions,
        shuffleOptions: !!cloud.shuffleOptions,
        oneTime: !!cloud.oneTime,
        deadline: cloud.deadline || null,
        questions: cloud.questions.map(function (q, i) {
          const opts = Array.isArray(q.options) ? q.options : [];
          const cIdx = typeof q.correctIndex === 'number' ? q.correctIndex : Math.max(0, opts.findIndex(function (o) { return o === q.solution; }));
          return { id: 'cl-' + i, question: q.question || q.q, options: opts, correctIndex: cIdx, solution: opts[cIdx], explanation: q.explanation || q.why || '' };
        })
      }, token);
    }

    function showQuizBrief(quiz, quizId) {
      if (quiz.deadline) {
        const dl = new Date(quiz.deadline);
        if (!Number.isNaN(dl.getTime()) && Date.now() > dl.getTime()) {
          mainEl.innerHTML = '<div class="qz-shell-narrow"><div class="qz-card qz-empty-box"><span>⏳</span><strong>This quiz has expired</strong><p>The creator set a deadline that has now passed.</p><button type="button" class="qz-btn primary" id="qzBackEntry">Try another code</button></div></div>';
          mainEl.querySelector('#qzBackEntry').addEventListener('click', function () { showEntryScreen(''); });
          return;
        }
      }

      const bests = getMap(BEST_KEY);
      const prevBest = bests[quizId];
      const usedMap = getMap(USED_KEY);
      if (quiz.oneTime && usedMap[quizId]) {
        mainEl.innerHTML = '<div class="qz-shell-narrow"><div class="qz-card qz-empty-box"><span>🔒</span><strong>One-attempt quiz already taken</strong><p>You have already completed this single-attempt quiz.</p><button type="button" class="qz-btn primary" id="qzBackEntry2">Open another quiz</button></div></div>';
        mainEl.querySelector('#qzBackEntry2').addEventListener('click', function () { showEntryScreen(''); });
        return;
      }

      mainEl.innerHTML =
        '<div class="qz-shell-narrow">' +
          '<section class="qz-card qz-panel-pad" style="padding:clamp(22px,4vw,34px)">' +
            '<span class="qz-eyebrow"><span class="qz-dot"></span> CUSTOM QUIZ READY</span>' +
            '<h1 style="margin:10px 0 8px;font-size:clamp(1.9rem,4.5vw,3rem);letter-spacing:-.05em">' + esc(quiz.title) + '</h1>' +
            (quiz.description ? '<p class="qz-muted" style="margin:0 0 18px;font-size:1rem">' + esc(quiz.description) + '</p>' : '<div style="height:10px"></div>') +
            '<div class="qz-result-metrics">' +
              '<div class="qz-metric"><strong>' + quiz.questions.length + '</strong><span>Questions</span></div>' +
              '<div class="qz-metric"><strong>' + (quiz.timerPerQ > 0 ? quiz.timerPerQ + 's / Q' : 'Relaxed') + '</strong><span>Timer</span></div>' +
              '<div class="qz-metric"><strong>' + (quiz.passingScore > 0 ? quiz.passingScore + '%' : 'Any score') + '</strong><span>Target</span></div>' +
              '<div class="qz-metric"><strong>' + (prevBest ? prevBest.score + '/' + prevBest.total : '—') + '</strong><span>Your best</span></div>' +
            '</div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">' +
              '<button type="button" class="qz-btn primary" id="qzStartCustom" style="flex:1;min-width:180px">Start Quiz →</button>' +
              '<button type="button" class="qz-btn secondary" id="qzOtherCode">Try another code</button>' +
            '</div>' +
          '</section>' +
        '</div>';

      mainEl.querySelector('#qzStartCustom').addEventListener('click', function () {
        QZ.sound.play('click');
        launchCustomEngine(quiz, quizId);
      });
      mainEl.querySelector('#qzOtherCode').addEventListener('click', function () {
        showEntryScreen('');
      });
    }

    function launchCustomEngine(quiz, quizId) {
      let qs = quiz.questions.slice();
      if (quiz.shuffleQuestions) qs = QZ.shuffle(qs);
      const engineQuestions = qs.map(function (q, idx) {
        return {
          id: q.id || ('cq-' + idx),
          q: q.question,
          a: q.options.slice(),
          correct: q.correctIndex,
          why: q.explanation || ('The correct answer is ' + (q.options[q.correctIndex] || q.solution || '') + '.'),
          hint: ''
        };
      });

      QZEngine.mount(mainEl, {
        title: quiz.title,
        eyebrow: '🎯 CUSTOM QUIZ',
        mode: 'custom',
        subject: 'custom',
        difficulty: 'custom',
        questions: engineQuestions,
        timerPerQ: quiz.timerPerQ || 0,
        passingScore: quiz.passingScore || 0,
        shuffleOptions: !!quiz.shuffleOptions,
        enableLifelines: true,
        accent: '#a4f2d6',
        backHref: './index.html',
        backLabel: '← Quiz Hub',
        onRestart: function () {
          showEntryScreen('');
        },
        extraResultHtml:
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">' +
            '<button type="button" class="qz-btn secondary sm" id="qzTakeAnother">Try another quiz code</button>' +
            '<a class="qz-btn secondary sm" href="./customquiz.html">🛠️ Build your own quiz</a>' +
          '</div>',
        onFinish: function (summary) {
          const bests = getMap(BEST_KEY);
          const prev = bests[quizId];
          if (!prev || summary.score > prev.score) {
            bests[quizId] = { score: summary.score, total: summary.total, ts: Date.now() };
            setMap(BEST_KEY, bests);
          }
          if (quiz.oneTime) {
            const used = getMap(USED_KEY);
            used[quizId] = Date.now();
            setMap(USED_KEY, used);
          }
          const btn = mainEl.querySelector('#qzTakeAnother');
          if (btn) btn.addEventListener('click', function () { showEntryScreen(''); });
        }
      });
      global.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Auto-load from URL query parameters (?q=... or ?token=... or ?code=...)
    const params = new URLSearchParams(location.search);
    const qCode = params.get('q');
    const tCode = params.get('token') || params.get('code');
    if (qCode) {
      const decoded = QZ.decodeQuizPayload(qCode);
      if (decoded && decoded.questions.length) {
        showQuizBrief(decoded, 'link-' + qCode.slice(0, 16));
        return;
      }
    }
    if (tCode) {
      handleLookup(tCode);
      return;
    }
    showEntryScreen('');
  }

  global.QZCustomPlay = { mount: mount };
})(window);

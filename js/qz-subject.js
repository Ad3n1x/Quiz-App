/* QZ Subject Hub & Dedicated Subject Quiz Controller */
(function (global) {
  'use strict';

  const QZ = global.QZ;
  const QZData = global.QZData;
  const QZEngine = global.QZEngine;
  const esc = QZ.escapeHtml;

  const DIFF_META = {
    easy: { label: 'Easy', num: '01', badge: 'FOUNDATIONS', desc: 'Core recall, clear fundamentals, and quick warm-ups.', color: '#34d399', defaultTimer: 0 },
    medium: { label: 'Medium', num: '02', badge: 'CORE CONCEPTS', desc: 'Multi-step reasoning, calculations, and deeper understanding.', color: '#38bdf8', defaultTimer: 25 },
    hard: { label: 'Hard', num: '03', badge: 'MASTERY CHALLENGE', desc: 'Tricky applications, deeper analysis, and sharp problem-solving.', color: '#ff6b35', defaultTimer: 30 },
    mixed: { label: 'Mixed Challenge', num: '★', badge: 'ALL TIERS', desc: 'A blended mix of Easy, Medium, and Hard questions.', color: '#d4ff3f', defaultTimer: 25 }
  };

  function getSavedPrefs(subjectKey) {
    try {
      const raw = JSON.parse(localStorage.getItem('qz-subj-prefs-' + subjectKey) || '{}');
      return {
        count: Number(raw.count) || 10,
        pace: raw.pace || 'classic' // 'classic' | 'timed' | 'blitz'
      };
    } catch (e) {
      return { count: 10, pace: 'classic' };
    }
  }

  function savePrefs(subjectKey, prefs) {
    try { localStorage.setItem('qz-subj-prefs-' + subjectKey, JSON.stringify(prefs)); } catch (e) {}
  }

  function startSubjectQuiz(mountEl, subjectKey, diffKey, prefs) {
    const sub = QZData.SUBJECTS[subjectKey];
    if (!sub || !mountEl) return;
    const d = DIFF_META[diffKey] ? diffKey : 'easy';
    const rawQuestions = QZData.getSubjectQuestions(subjectKey, d);
    const ordered = QZ.prioritizeUnseen(rawQuestions);
    const count = Math.min(ordered.length, Math.max(3, prefs.count === 'all' ? ordered.length : Number(prefs.count) || 10));
    const selected = ordered.slice(0, count);
    const timerPerQ = prefs.pace === 'timed' ? (d === 'easy' ? 20 : d === 'medium' ? 25 : 30) : prefs.pace === 'blitz' ? 15 : 0;
    const modeTag = prefs.pace === 'blitz' ? 'blitz' : 'subject';
    const diffLabel = DIFF_META[d].label;

    QZEngine.mount(mountEl, {
      title: sub.shortName + ' · ' + diffLabel,
      eyebrow: sub.icon + ' ' + sub.name.toUpperCase() + ' · ' + DIFF_META[d].badge,
      mode: modeTag,
      subject: subjectKey,
      difficulty: d,
      questions: selected,
      timerPerQ: timerPerQ,
      shuffleOptions: true,
      enableLifelines: true,
      accent: sub.color,
      backHref: sub.hubUrl,
      backLabel: '← ' + sub.shortName + ' Hub',
      onRestart: function () {
        startSubjectQuiz(mountEl, subjectKey, d, prefs);
      },
      onQuit: function () {
        if (sub.quizUrls && sub.quizUrls[d]) {
          location.href = sub.quizUrls[d];
        } else {
          renderSubjectHub(mountEl, subjectKey);
        }
      }
    });
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderSubjectHub(mainEl, subjectKey) {
    const sub = QZData.SUBJECTS[subjectKey];
    if (!sub || !mainEl) return;
    const profile = QZ.getProfile();
    const mastery = QZ.getSubjectMastery(subjectKey);
    const prefs = getSavedPrefs(subjectKey);
    const isInlinePlayHub = !sub.quizUrls.easy.includes('quiz.html') && !sub.quizUrls.easy.includes('norm.html') && !sub.quizUrls.easy.includes('hard.html') && !sub.quizUrls.easy.includes('easy.html');

    function paint() {
      const freshProfile = QZ.getProfile();
      const freshMastery = QZ.getSubjectMastery(subjectKey);

      const cardsHtml = ['easy', 'medium', 'hard'].map(function (diffKey) {
        const meta = DIFF_META[diffKey];
        const qCount = (sub.difficulties[diffKey] || []).length;
        const best = freshProfile.subjectBests[subjectKey] && freshProfile.subjectBests[subjectKey][diffKey];
        const bestText = best && best.attempts > 0
          ? 'Best: ' + best.bestScore + '/' + best.bestTotal + ' (' + best.bestPct + '%)'
          : 'Not attempted yet';

        const hrefParams = '?count=' + encodeURIComponent(prefs.count) + '&pace=' + encodeURIComponent(prefs.pace) + '&autostart=1';
        const isDedicated = sub.quizUrls[diffKey] && !sub.quizUrls[diffKey].includes(sub.hubUrl);

        return (
          '<article class="qz-diff-card" style="--diff-color:' + meta.color + '">' +
            '<div class="qz-arena-top">' +
              '<span class="qz-arena-icon" style="--arena-color:' + meta.color + ';width:42px;height:42px;font-family:var(--font-mono);font-size:1rem">' + meta.num + '</span>' +
              '<span class="qz-chip" style="color:' + meta.color + ';border-color:' + meta.color + '">' + meta.badge + '</span>' +
            '</div>' +
            '<h2>' + meta.label + '</h2>' +
            '<p class="qz-muted" style="margin:0 0 14px;font-size:.9rem;line-height:1.55">' + esc(meta.desc) + '</p>' +
            '<div class="qz-diff-meta">' +
              '<span class="qz-chip">' + qCount + ' Qs</span>' +
              '<span class="qz-chip ' + (best ? 'accent' : '') + '">🏆 ' + esc(bestText) + '</span>' +
            '</div>' +
            '<div style="margin-top:auto;display:grid;gap:8px">' +
              (isDedicated
                ? '<a class="qz-btn primary wide" href="' + esc(sub.quizUrls[diffKey] + hrefParams) + '">Play ' + meta.label + ' →</a>'
                : '<button type="button" class="qz-btn primary wide" data-launch-diff="' + diffKey + '">Play ' + meta.label + ' →</button>') +
            '</div>' +
          '</article>'
        );
      }).join('');

      const totalQs = Object.values(sub.difficulties).reduce(function (sum, arr) { return sum + arr.length; }, 0);

      mainEl.innerHTML =
        '<section class="qz-card qz-subject-hero">' +
          '<div class="qz-subject-hero-left">' +
            '<div class="qz-subject-big-icon" style="color:' + sub.color + '">' + sub.icon + '</div>' +
            '<div>' +
              '<span class="qz-eyebrow"><span class="qz-dot"></span> SUBJECT ARENA</span>' +
              '<h1>' + esc(sub.name) + '</h1>' +
              '<p class="qz-muted" style="margin:0">' + esc(sub.tagline) + ' · ' + totalQs + ' curated questions with explanations.</p>' +
            '</div>' +
          '</div>' +
          '<div class="qz-mastery-box" style="min-width:min(100%,220px);display:grid;gap:8px">' +
            '<div style="display:flex;justify-content:space-between;font-size:.84rem"><strong>Your Mastery</strong><span class="qz-muted">' +
              (freshMastery.attempts > 0 ? freshMastery.accuracyPct + '% avg (' + freshMastery.attempts + ' runs)' : 'Ready to start') +
            '</span></div>' +
            '<div class="qz-bar-track lg"><span style="width:' + freshMastery.accuracyPct + '%;background:' + sub.color + '"></span></div>' +
            '<button type="button" class="qz-btn secondary sm" id="qzPlayMixedBtn">🎲 Play Mixed Difficulty</button>' +
          '</div>' +
        '</section>' +
        '<section class="qz-settings-strip" aria-label="Session settings">' +
          '<div class="qz-setting-group">' +
            '<label>Questions</label>' +
            '<div class="qz-segmented" role="group" aria-label="Number of questions">' +
              '<button type="button" class="qz-seg-btn' + (String(prefs.count) === '5' ? ' active' : '') + '" data-count="5">5 Quick</button>' +
              '<button type="button" class="qz-seg-btn' + (String(prefs.count) === '10' ? ' active' : '') + '" data-count="10">10 Standard</button>' +
              '<button type="button" class="qz-seg-btn' + (String(prefs.count) === 'all' ? ' active' : '') + '" data-count="all">All</button>' +
            '</div>' +
          '</div>' +
          '<div class="qz-setting-group">' +
            '<label>Pace</label>' +
            '<div class="qz-segmented" role="group" aria-label="Quiz pace">' +
              '<button type="button" class="qz-seg-btn' + (prefs.pace === 'classic' ? ' active' : '') + '" data-pace="classic">🌿 Classic (Untimed)</button>' +
              '<button type="button" class="qz-seg-btn' + (prefs.pace === 'timed' ? ' active' : '') + '" data-pace="timed">⏱ Timed</button>' +
              '<button type="button" class="qz-seg-btn' + (prefs.pace === 'blitz' ? ' active' : '') + '" data-pace="blitz">⚡ Blitz (15s)</button>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="qz-diff-grid">' + cardsHtml + '</section>' +
        '<section class="qz-section" id="qzSubjectInternetSection" aria-label="Live internet knowledge for ' + esc(sub.name) + '">' +
          '<div class="qz-sec-head">' +
            '<div>' +
              '<span class="qz-eyebrow"><span class="qz-dot"></span> LIVE INTERNET KNOWLEDGE · ' + esc(sub.name.toUpperCase()) + '</span>' +
              '<h2 style="margin-top:6px">' + sub.icon + ' Live ' + esc(sub.name) + ' From the Internet</h2>' +
              '<p class="qz-muted" id="qzSubjNetSources">Connecting to Wikipedia, Open Trivia &amp; global encyclopedic feeds…</p>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="qz-btn primary sm" id="qzPlaySubjWebQuiz">⚡ Play Live ' + esc(sub.shortName) + ' Web Quiz</button>' +
              '<button type="button" class="qz-btn secondary sm" id="qzRefreshSubjNet">↻ Refresh Web Info</button>' +
              '<a class="qz-btn secondary sm" href="./explore.html?topic=' + encodeURIComponent(sub.name) + '">📡 Deep Explore Web →</a>' +
            '</div>' +
          '</div>' +
          '<div id="qzSubjNetGrid" class="qz-net-grid"></div>' +
          '<div style="margin-top:14px;display:flex;justify-content:center">' +
            '<button type="button" class="qz-btn secondary sm" id="qzLoadMoreSubjWeb">＋ Load 12 More ' + esc(sub.shortName) + ' Articles From Web</button>' +
          '</div>' +
        '</section>' +
        (freshProfile.missed.filter(function (m) { return m.subject === subjectKey; }).length > 0
          ? '<section class="qz-card qz-panel-pad" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:20px">' +
              '<div><strong>🎯 You have ' + freshProfile.missed.filter(function (m) { return m.subject === subjectKey; }).length + ' saved weak spot(s) in ' + esc(sub.name) + '</strong>' +
              '<p class="qz-muted" style="margin:4px 0 0;font-size:.88rem">Turn past misses into permanent mastery.</p></div>' +
              '<button type="button" class="qz-btn gold" id="qzDrillSubjMissed">Drill ' + esc(sub.shortName) + ' Weak Spots →</button>' +
            '</section>'
          : '');

      let subjArticles = [];
      let subjOffset = 0;

      async function launchSubjectWebQuiz(articles, customTitle) {
        const QZInternet = global.QZInternet;
        const QZWebGen = global.QZWebGen;
        if (!QZInternet) return;
        const list = (articles && articles.length >= 4) ? articles : subjArticles;
        let qs = QZInternet.synthesizeQuizFromArticles(list, customTitle || (sub.name + ' Live Web'), 8, subjectKey);
        if (QZWebGen && QZWebGen.fetchOpenTrivia && !customTitle) {
          try {
            const triv = await QZWebGen.fetchOpenTrivia(subjectKey, 5, 4000);
            const seenQ = new Set(qs.map(function (x) { return x.q.toLowerCase(); }));
            triv.forEach(function (item) {
              if (!seenQ.has(item.q.toLowerCase())) { qs.push(item); seenQ.add(item.q.toLowerCase()); }
            });
            qs = QZ.shuffle(qs).slice(0, 10);
          } catch (e) {}
        }
        if (!qs.length) {
          QZ.toast('Loading ' + sub.shortName + ' facts from the internet first…', 'info');
          return;
        }
        QZEngine.mount(mainEl, {
          title: sub.name + ' · Live Internet Quiz',
          eyebrow: '🌐 LIVE WEB · ' + sub.name.toUpperCase(),
          mode: 'web-topic',
          subject: subjectKey,
          difficulty: 'web',
          questions: qs,
          timerPerQ: 0,
          enableLifelines: true,
          accent: sub.color,
          backHref: sub.hubUrl,
          backLabel: '← ' + sub.shortName + ' Hub',
          onRestart: function () {
            launchSubjectWebQuiz(subjArticles, null);
          },
          onQuit: function () { renderSubjectHub(mainEl, subjectKey); }
        });
        global.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function renderSubjNetCards(articles) {
        const grid = mainEl.querySelector('#qzSubjNetGrid');
        if (!grid) return;
        grid.innerHTML = articles.slice(0, 9).map(function (a, idx) {
          const thumb = a.image
            ? '<img class="qz-net-thumb" src="' + esc(a.image) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">'
            : '<div class="qz-net-thumb-fallback" aria-hidden="true">' + sub.icon + '</div>';
          return (
            '<article class="qz-card qz-subj-net-card">' +
              '<div class="qz-net-card-top">' +
                thumb +
                '<div style="min-width:0;flex:1">' +
                  '<span class="qz-chip" style="font-size:.68rem;margin-bottom:4px">' + esc(a.tag || a.source || 'Web') + '</span>' +
                  '<h3>' + esc(a.title) + '</h3>' +
                '</div>' +
              '</div>' +
              '<p class="qz-muted">' + esc(a.summary) + '</p>' +
              '<div class="qz-net-card-foot">' +
                (a.url ? '<a class="qz-source-link sm" style="margin:0" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">📚 ' + esc(a.source || 'Source') + ' ↗</a>' : '') +
                '<button type="button" class="qz-btn primary sm" data-subj-quiz="' + idx + '">⚡ Quiz</button>' +
              '</div>' +
            '</article>'
          );
        }).join('');

        grid.querySelectorAll('[data-subj-quiz]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const art = articles[Number(btn.getAttribute('data-subj-quiz'))];
            const related = [art].concat(articles.filter(function (x) { return x.title !== art.title; }).slice(0, 7));
            launchSubjectWebQuiz(related, art.title.slice(0, 32));
          });
        });
      }

      async function loadSubjectInternetFeed(fresh, loadMore) {
        const QZInternet = global.QZInternet;
        const grid = mainEl.querySelector('#qzSubjNetGrid');
        const srcEl = mainEl.querySelector('#qzSubjNetSources');
        if (!QZInternet) return;
        if (grid && fresh && !loadMore) {
          grid.innerHTML = '<div class="qz-card qz-panel-pad qz-muted">Fetching fresh ' + esc(sub.name) + ' knowledge from Wikipedia, Open Trivia &amp; web sources…</div>';
        }
        try {
          if (loadMore) {
            const queryList = (QZInternet.SECTION_MAP[subjectKey] && QZInternet.SECTION_MAP[subjectKey].queries) || [sub.name];
            const q = queryList[(subjOffset / 14) % queryList.length];
            const extra = await QZInternet.fetchWikipediaSearch(q, 12, subjOffset);
            subjOffset += 14;
            const seen = new Set(subjArticles.map(function (a) { return a.title.toLowerCase(); }));
            extra.forEach(function (a) { if (a.title && a.summary && !seen.has(a.title.toLowerCase())) subjArticles.push(a); });
          } else {
            const sec = await QZInternet.getSectionKnowledge(subjectKey, { fresh: !!fresh, limit: 12, quizCount: 10 });
            subjArticles = (sec && sec.articles) ? sec.articles : [];
            if (srcEl && sec && sec.sources && sec.sources.length) {
              srcEl.textContent = 'Live sources active: ' + sec.sources.join(' · ') + ' — tap any card to read or quiz yourself.';
            }
          }
          renderSubjNetCards(subjArticles);
        } catch {
          subjArticles = (QZInternet.ENCYCLOPEDIA_VAULT[subjectKey] || []).slice();
          if (srcEl) srcEl.textContent = 'Verified ' + sub.name + ' encyclopedia vault ready (tap Refresh to query live web).';
          renderSubjNetCards(subjArticles);
        }
      }

      loadSubjectInternetFeed(false, false);
      const playWebBtn = mainEl.querySelector('#qzPlaySubjWebQuiz');
      if (playWebBtn) playWebBtn.addEventListener('click', function () { QZ.sound.play('click'); launchSubjectWebQuiz(subjArticles); });
      const refNetBtn = mainEl.querySelector('#qzRefreshSubjNet');
      if (refNetBtn) refNetBtn.addEventListener('click', function () { subjOffset = 0; loadSubjectInternetFeed(true, false); });
      const moreNetBtn = mainEl.querySelector('#qzLoadMoreSubjWeb');
      if (moreNetBtn) moreNetBtn.addEventListener('click', function () { loadSubjectInternetFeed(true, true); });

      // Bind segmented controls
      mainEl.querySelectorAll('[data-count]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          prefs.count = btn.getAttribute('data-count');
          savePrefs(subjectKey, prefs);
          paint();
        });
      });
      mainEl.querySelectorAll('[data-pace]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          prefs.pace = btn.getAttribute('data-pace');
          savePrefs(subjectKey, prefs);
          paint();
        });
      });
      mainEl.querySelectorAll('[data-launch-diff]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          QZ.sound.play('click');
          startSubjectQuiz(mainEl, subjectKey, btn.getAttribute('data-launch-diff'), prefs);
        });
      });
      const mixedBtn = mainEl.querySelector('#qzPlayMixedBtn');
      if (mixedBtn) {
        mixedBtn.addEventListener('click', function () {
          QZ.sound.play('click');
          startSubjectQuiz(mainEl, subjectKey, 'mixed', prefs);
        });
      }
      const drillBtn = mainEl.querySelector('#qzDrillSubjMissed');
      if (drillBtn) {
        drillBtn.addEventListener('click', function () {
          const missed = QZ.shuffle(QZ.getProfile().missed.filter(function (m) { return m.subject === subjectKey; }));
          QZEngine.mount(mainEl, {
            title: sub.name + ' · Weak Spots',
            eyebrow: '🎯 REDEMPTION DRILL',
            mode: 'mistakes',
            subject: subjectKey,
            difficulty: 'review',
            questions: missed,
            timerPerQ: 0,
            accent: sub.color,
            backHref: sub.hubUrl,
            backLabel: '← ' + sub.shortName + ' Hub',
            onRestart: function () {
              const fresh = QZ.shuffle(QZ.getProfile().missed.filter(function (m) { return m.subject === subjectKey; }));
              if (fresh.length) startSubjectQuiz(mainEl, subjectKey, 'mixed', prefs);
              else renderSubjectHub(mainEl, subjectKey);
            },
            onQuit: function () { renderSubjectHub(mainEl, subjectKey); }
          });
        });
      }
    }

    // Check URL ?diff=easy|medium|hard|mixed or ?drill=mistakes
    const params = new URLSearchParams(location.search);
    if (params.get('pace')) prefs.pace = params.get('pace');
    if (params.get('count')) prefs.count = params.get('count');
    const requestedDiff = params.get('diff');
    if (requestedDiff && DIFF_META[requestedDiff]) {
      startSubjectQuiz(mainEl, subjectKey, requestedDiff, prefs);
      return;
    }
    if (params.get('drill') === 'mistakes' && profile.missed.length) {
      QZEngine.mount(mainEl, {
        title: sub.name + ' · Weak Spots',
        eyebrow: '🎯 REDEMPTION DRILL',
        mode: 'mistakes',
        subject: subjectKey,
        difficulty: 'review',
        questions: QZ.shuffle(profile.missed.filter(function (m) { return m.subject === subjectKey; })),
        timerPerQ: 0,
        accent: sub.color,
        backHref: sub.hubUrl,
        backLabel: '← ' + sub.shortName + ' Hub',
        onQuit: function () { renderSubjectHub(mainEl, subjectKey); }
      });
      return;
    }
    paint();
  }

  function renderDedicatedQuizPage(mainEl, subjectKey, diffKey) {
    const sub = QZData.SUBJECTS[subjectKey];
    if (!sub || !mainEl) return;
    const params = new URLSearchParams(location.search);
    const prefs = getSavedPrefs(subjectKey);
    if (params.get('count')) prefs.count = params.get('count');
    if (params.get('pace')) prefs.pace = params.get('pace');
    const d = DIFF_META[diffKey] ? diffKey : 'easy';
    const meta = DIFF_META[d];

    document.title = sub.name + ' — ' + meta.label + ' | QZ';
    const headerEl = document.getElementById('qzHeader');
    if (headerEl) {
      QZ.renderHeader(headerEl, {
        backHref: sub.hubUrl,
        backLabel: sub.shortName + ' Hub',
        brandSub: '/ ' + sub.shortName.toUpperCase()
      });
    }

    function showBrief() {
      const profile = QZ.getProfile();
      const best = profile.subjectBests[subjectKey] && profile.subjectBests[subjectKey][d];
      const totalAvailable = (sub.difficulties[d] || []).length;

      mainEl.innerHTML =
        '<div class="qz-shell-narrow">' +
          '<section class="qz-card qz-panel-pad" style="padding:clamp(22px,4vw,34px)">' +
            '<div class="qz-arena-top">' +
              '<span class="qz-chip accent">' + sub.icon + ' ' + esc(sub.name.toUpperCase()) + ' · ' + meta.badge + '</span>' +
              '<a class="qz-link-btn" href="' + esc(sub.hubUrl) + '">Switch difficulty</a>' +
            '</div>' +
            '<h1 style="margin:10px 0 8px;font-size:clamp(1.8rem,4vw,2.6rem);letter-spacing:-.045em">' + esc(sub.name) + ' — ' + esc(meta.label) + '</h1>' +
            '<p class="qz-muted" style="margin:0 0 20px">' + esc(meta.desc) + '</p>' +
            '<div class="qz-result-metrics">' +
              '<div class="qz-metric"><strong>' + totalAvailable + '</strong><span>Verified questions</span></div>' +
              '<div class="qz-metric"><strong>' + (best ? best.bestScore + '/' + best.bestTotal : '—') + '</strong><span>Your best score</span></div>' +
              '<div class="qz-metric"><strong>' + (best ? best.bestPct + '%' : '—') + '</strong><span>Top accuracy</span></div>' +
              '<div class="qz-metric"><strong>💡 Included</strong><span>Explanations &amp; hints</span></div>' +
            '</div>' +
            '<div class="qz-settings-strip" style="margin:0 0 20px">' +
              '<div class="qz-setting-group">' +
                '<label>Length</label>' +
                '<div class="qz-segmented">' +
                  '<button type="button" class="qz-seg-btn' + (String(prefs.count) === '5' ? ' active' : '') + '" data-c="5">5</button>' +
                  '<button type="button" class="qz-seg-btn' + (String(prefs.count) === '10' ? ' active' : '') + '" data-c="10">10</button>' +
                  '<button type="button" class="qz-seg-btn' + (String(prefs.count) === 'all' ? ' active' : '') + '" data-c="all">All (' + totalAvailable + ')</button>' +
                '</div>' +
              '</div>' +
              '<div class="qz-setting-group">' +
                '<label>Pace</label>' +
                '<div class="qz-segmented">' +
                  '<button type="button" class="qz-seg-btn' + (prefs.pace === 'classic' ? ' active' : '') + '" data-p="classic">🌿 Relaxed</button>' +
                  '<button type="button" class="qz-seg-btn' + (prefs.pace === 'timed' ? ' active' : '') + '" data-p="timed">⏱ Timed</button>' +
                  '<button type="button" class="qz-seg-btn' + (prefs.pace === 'blitz' ? ' active' : '') + '" data-p="blitz">⚡ 15s Blitz</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="qz-action-row">' +
              '<button type="button" class="qz-btn primary" id="qzStartDedicated" style="flex:1;min-width:min(100%,180px)">Start ' + esc(meta.label) + ' Quiz →</button>' +
              '<a class="qz-btn secondary" href="' + esc(sub.hubUrl) + '">← Back to ' + esc(sub.shortName) + '</a>' +
            '</div>' +
          '</section>' +
        '</div>';

      mainEl.querySelectorAll('[data-c]').forEach(function (b) {
        b.addEventListener('click', function () { prefs.count = b.getAttribute('data-c'); savePrefs(subjectKey, prefs); showBrief(); });
      });
      mainEl.querySelectorAll('[data-p]').forEach(function (b) {
        b.addEventListener('click', function () { prefs.pace = b.getAttribute('data-p'); savePrefs(subjectKey, prefs); showBrief(); });
      });
      mainEl.querySelector('#qzStartDedicated').addEventListener('click', function () {
        QZ.sound.play('click');
        startSubjectQuiz(mainEl, subjectKey, d, prefs);
      });
    }

    if (params.get('autostart') === '1') {
      startSubjectQuiz(mainEl, subjectKey, d, prefs);
    } else {
      showBrief();
    }
  }

  global.QZSubject = {
    renderSubjectHub: renderSubjectHub,
    renderDedicatedQuizPage: renderDedicatedQuizPage
  };
})(window);

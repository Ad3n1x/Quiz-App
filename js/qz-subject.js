/* QZ Subject Hub & Dedicated Subject Quiz Controller — 100% Live Internet Questions (Zero Default Question Banks!) */
(function (global) {
  'use strict';

  const QZ = global.QZ;
  const QZData = global.QZData;
  const QZEngine = global.QZEngine;
  const esc = QZ.escapeHtml;

  const DIFF_META = {
    easy: { label: 'Easy', num: '01', badge: 'WARM-UP', desc: 'Friendly questions pulled fresh from the web to get you started.', color: '#34d399', defaultTimer: 0 },
    medium: { label: 'Medium', num: '02', badge: 'POPULAR', desc: 'Engaging facts and challenges from Wikipedia, NASA & live trivia feeds.', color: '#38bdf8', defaultTimer: 25 },
    hard: { label: 'Hard', num: '03', badge: 'EXPERT', desc: 'Brain-stretching deep cuts pulled live from global encyclopedias.', color: '#ff6b35', defaultTimer: 30 },
    mixed: { label: 'Surprise Me', num: '★', badge: 'ALL LEVELS', desc: 'A fresh mix of Easy, Medium & Hard straight from the internet.', color: '#d4ff3f', defaultTimer: 25 }
  };

  function getSavedPrefs(subjectKey) {
    try {
      const raw = JSON.parse(localStorage.getItem('qz-subj-prefs-' + subjectKey) || '{}');
      return {
        count: raw.count || '10',
        pace: raw.pace || 'classic'
      };
    } catch (e) {
      return { count: '10', pace: 'classic' };
    }
  }

  function savePrefs(subjectKey, prefs) {
    try { localStorage.setItem('qz-subj-prefs-' + subjectKey, JSON.stringify(prefs)); } catch (e) {}
  }

  async function startSubjectQuiz(mountEl, subjectKey, diffKey, prefs) {
    const sub = QZData.SUBJECTS[subjectKey];
    if (!sub || !mountEl) return;
    const d = DIFF_META[diffKey] ? diffKey : 'easy';
    const diffLabel = DIFF_META[d].label;
    const count = prefs.count === 'all' ? 12 : Math.max(3, Number(prefs.count) || 10);
    const timerPerQ = prefs.pace === 'timed' ? (d === 'easy' ? 20 : d === 'medium' ? 25 : 30) : prefs.pace === 'blitz' ? 15 : 0;
    const modeTag = prefs.pace === 'blitz' ? 'blitz' : 'subject';

    if (global.QZInternet && QZInternet.showInternetLoading) {
      QZInternet.showInternetLoading(
        mountEl,
        'Pulling fresh ' + sub.shortName + ' (' + diffLabel + ') questions…',
        'Fetching brand-new questions from Wikipedia, Open Trivia DB & live web sources so every round feels new.'
      );
    }

    try {
      let qs = [];
      let sources = [];
      let offlineNotice = '';
      let isOffline = false;

      if (global.QZInternet && typeof QZInternet.generateFreshInternetQuiz === 'function') {
        const res = await QZInternet.generateFreshInternetQuiz({
          subject: subjectKey,
          difficulty: d,
          count: count,
          avoidSeen: true
        });
        qs = res.quizQuestions || [];
        sources = res.sources || [];
        offlineNotice = res.offlineNotice || '';
        isOffline = Boolean(res.offline);
      }

      if (!qs.length) {
        if (global.QZInternet && QZInternet.renderInternetRetryCard) {
          QZInternet.renderInternetRetryCard(mountEl, {
            message: 'Couldn’t load fresh ' + sub.shortName + ' questions right now. Check your connection and try again!',
            onRetry: function () { startSubjectQuiz(mountEl, subjectKey, d, prefs); },
            backHref: sub.hubUrl,
            backLabel: '← Back to ' + sub.shortName
          });
        }
        return;
      }

      const sourceBanner = isOffline
        ? '<div class="qz-offline-notice">⚠️ ' + esc(offlineNotice) + '</div>'
        : '<div class="qz-live-source-bar">🌐 Fresh from the internet: ' + esc(sources.join(' · ')) + '</div>';
      mountEl.innerHTML = sourceBanner + '<div id="qzSubjQuizInner"></div>';
      const inner = mountEl.querySelector('#qzSubjQuizInner');

      QZEngine.mount(inner, {
        title: sub.shortName + ' · ' + diffLabel,
        eyebrow: sub.icon + ' ' + sub.name.toUpperCase() + ' · LIVE FROM THE WEB',
        mode: modeTag,
        subject: subjectKey,
        difficulty: d,
        questions: qs,
        timerPerQ: timerPerQ,
        shuffleOptions: false,
        enableLifelines: true,
        accent: sub.color,
        backHref: sub.hubUrl,
        backLabel: '← ' + sub.shortName + ' Hub',
        onRestart: function () {
          // Every replay pulls BRAND-NEW live questions from the internet!
          startSubjectQuiz(mountEl, subjectKey, d, prefs);
        },
        onQuit: function () {
          if (sub.quizUrls && sub.quizUrls[d] && !sub.quizUrls[d].includes(sub.hubUrl)) {
            location.href = sub.quizUrls[d];
          } else {
            renderSubjectHub(mountEl, subjectKey);
          }
        },
        onFinish: function () {
          const p = QZ.getProfile();
          p.webFactsLearned = (p.webFactsLearned || 0) + qs.length;
          QZ.saveProfile(p);
        }
      });
      global.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (global.QZInternet && QZInternet.renderInternetRetryCard) {
        QZInternet.renderInternetRetryCard(mountEl, {
          message: 'Couldn’t reach the internet for fresh ' + sub.shortName + ' questions. Please try again.',
          onRetry: function () { startSubjectQuiz(mountEl, subjectKey, d, prefs); },
          backHref: sub.hubUrl,
          backLabel: '← Back to ' + sub.shortName
        });
      }
    }
  }

  function renderSubjectHub(mainEl, subjectKey) {
    const sub = QZData.SUBJECTS[subjectKey];
    if (!sub || !mainEl) return;
    const profile = QZ.getProfile();
    const prefs = getSavedPrefs(subjectKey);

    function paint() {
      const freshProfile = QZ.getProfile();
      const freshMastery = QZ.getSubjectMastery(subjectKey);

      const cardsHtml = ['easy', 'medium', 'hard'].map(function (diffKey) {
        const meta = DIFF_META[diffKey];
        const best = freshProfile.subjectBests[subjectKey] && freshProfile.subjectBests[subjectKey][diffKey];
        const bestText = best && best.attempts > 0
          ? 'Best: ' + best.bestScore + '/' + best.bestTotal + ' (' + best.bestPct + '%)'
          : 'Fresh every time';

        const hrefParams = '?count=' + encodeURIComponent(prefs.count) + '&pace=' + encodeURIComponent(prefs.pace) + '&autostart=1';

        return (
          '<article class="qz-diff-card" style="--diff-color:' + meta.color + '">' +
            '<div class="qz-arena-top">' +
              '<span class="qz-arena-icon" style="--arena-color:' + meta.color + ';width:42px;height:42px;font-family:var(--font-mono);font-size:1rem">' + meta.num + '</span>' +
              '<span class="qz-chip" style="color:' + meta.color + ';border-color:' + meta.color + '">' + meta.badge + '</span>' +
            '</div>' +
            '<h2>' + meta.label + '</h2>' +
            '<p class="qz-muted" style="margin:0 0 14px;font-size:.9rem;line-height:1.55">' + esc(meta.desc) + '</p>' +
            '<div class="qz-diff-meta">' +
              '<span class="qz-chip accent">∞ Live Web Qs</span>' +
              '<span class="qz-chip">🏆 ' + esc(bestText) + '</span>' +
            '</div>' +
            '<div style="margin-top:auto;display:grid;gap:8px">' +
              '<button type="button" class="qz-btn primary wide" data-launch-diff="' + diffKey + '">▶ Play ' + meta.label + ' (Fresh) →</button>' +
              (sub.quizUrls[diffKey] && !sub.quizUrls[diffKey].includes(sub.hubUrl)
                ? '<a class="qz-link-btn" style="text-align:center;font-size:.84rem" href="' + esc(sub.quizUrls[diffKey] + hrefParams) + '">Open dedicated ' + meta.label + ' page</a>'
                : '') +
            '</div>' +
          '</article>'
        );
      }).join('');

      mainEl.innerHTML =
        '<section class="qz-card qz-subject-hero">' +
          '<div class="qz-subject-hero-left">' +
            '<div class="qz-subject-big-icon" style="color:' + sub.color + '">' + sub.icon + '</div>' +
            '<div>' +
              '<span class="qz-eyebrow"><span class="qz-dot"></span> LIVE INTERNET SUBJECT ARENA</span>' +
              '<h1>' + esc(sub.name) + '</h1>' +
              '<p class="qz-muted" style="margin:0">' + esc(sub.tagline) + ' Every quiz is freshly pulled from the internet so it always feels new.</p>' +
            '</div>' +
          '</div>' +
          '<div class="qz-mastery-box" style="min-width:min(100%,230px);display:grid;gap:8px">' +
            '<div style="display:flex;justify-content:space-between;font-size:.84rem"><strong>Your Progress</strong><span class="qz-muted">' +
              (freshMastery.attempts > 0 ? freshMastery.accuracyPct + '% avg (' + freshMastery.attempts + ' runs)' : 'Ready to play') +
            '</span></div>' +
            '<div class="qz-bar-track lg"><span style="width:' + freshMastery.accuracyPct + '%;background:' + sub.color + '"></span></div>' +
            '<button type="button" class="qz-btn gold sm" id="qzPlayMixedBtn">🎲 Surprise Me · Fresh Web Mix</button>' +
          '</div>' +
        '</section>' +
        '<section class="qz-settings-strip" aria-label="Quiz preferences">' +
          '<div class="qz-setting-group">' +
            '<label>Questions per round</label>' +
            '<div class="qz-segmented" role="group" aria-label="Number of questions">' +
              '<button type="button" class="qz-seg-btn' + (String(prefs.count) === '5' ? ' active' : '') + '" data-count="5">5 Quick</button>' +
              '<button type="button" class="qz-seg-btn' + (String(prefs.count) === '10' ? ' active' : '') + '" data-count="10">10 Standard</button>' +
              '<button type="button" class="qz-seg-btn' + (String(prefs.count) === 'all' ? ' active' : '') + '" data-count="all">12 Full</button>' +
            '</div>' +
          '</div>' +
          '<div class="qz-setting-group">' +
            '<label>Play style</label>' +
            '<div class="qz-segmented" role="group" aria-label="Quiz pace">' +
              '<button type="button" class="qz-seg-btn' + (prefs.pace === 'classic' ? ' active' : '') + '" data-pace="classic">🌿 Relaxed</button>' +
              '<button type="button" class="qz-seg-btn' + (prefs.pace === 'timed' ? ' active' : '') + '" data-pace="timed">⏱ Timed</button>' +
              '<button type="button" class="qz-seg-btn' + (prefs.pace === 'blitz' ? ' active' : '') + '" data-pace="blitz">⚡ 15s Blitz</button>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="qz-diff-grid">' + cardsHtml + '</section>' +
        '<section class="qz-section" id="qzSubjectInternetSection" aria-label="Live internet discoveries for ' + esc(sub.name) + '">' +
          '<div class="qz-sec-head">' +
            '<div>' +
              '<span class="qz-eyebrow"><span class="qz-dot"></span> LIVE FROM THE INTERNET · ' + esc(sub.name.toUpperCase()) + '</span>' +
              '<h2 style="margin-top:6px">' + sub.icon + ' Fresh ' + esc(sub.name) + ' Discoveries</h2>' +
              '<p class="qz-muted" id="qzSubjNetSources">Connecting to Wikipedia, Open Trivia &amp; live encyclopedic feeds…</p>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="qz-btn primary sm" id="qzPlaySubjWebQuiz">⚡ Play Live ' + esc(sub.shortName) + ' Quiz</button>' +
              '<button type="button" class="qz-btn secondary sm" id="qzRefreshSubjNet">🔄 Fetch New Articles</button>' +
              '<a class="qz-btn secondary sm" href="./explore.html?topic=' + encodeURIComponent(sub.name) + '">📡 Explore Web →</a>' +
            '</div>' +
          '</div>' +
          '<div id="qzSubjNetGrid" class="qz-net-grid"></div>' +
          '<div style="margin-top:14px;display:flex;justify-content:center">' +
            '<button type="button" class="qz-btn secondary sm" id="qzLoadMoreSubjWeb">＋ Load More From the Web</button>' +
          '</div>' +
        '</section>' +
        (freshProfile.missed.filter(function (m) { return m.subject === subjectKey; }).length > 0
          ? '<section class="qz-card qz-panel-pad" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-top:20px">' +
              '<div><strong>🎯 You have ' + freshProfile.missed.filter(function (m) { return m.subject === subjectKey; }).length + ' saved weak spot(s) in ' + esc(sub.name) + '</strong>' +
              '<p class="qz-muted" style="margin:4px 0 0;font-size:.88rem">Review past misses to lock them in for good.</p></div>' +
              '<button type="button" class="qz-btn gold" id="qzDrillSubjMissed">Review ' + esc(sub.shortName) + ' Weak Spots →</button>' +
            '</section>'
          : '');

      let subjArticles = [];
      let subjOffset = 0;

      // Populate instant highlighted articles synchronously so there is NEVER a blank grid
      if (global.QZInternet && QZInternet.ENCYCLOPEDIA_VAULT && QZInternet.ENCYCLOPEDIA_VAULT[subjectKey]) {
        subjArticles = QZ.shuffle(QZInternet.ENCYCLOPEDIA_VAULT[subjectKey]).slice(0, 9);
      }

      async function launchSubjectWebQuiz(customTopic) {
        const count = prefs.count === 'all' ? 12 : Math.max(3, Number(prefs.count) || 10);
        const topicToFetch = customTopic || sub.name;
        if (global.QZInternet && QZInternet.showInternetLoading) {
          QZInternet.showInternetLoading(mainEl, 'Pulling fresh ' + sub.name + ' questions from the web…', 'Searching Wikipedia, Open Trivia DB & live encyclopedic sources.');
        }
        const res = await QZInternet.generateFreshInternetQuiz({ subject: subjectKey, topic: topicToFetch, count: count, avoidSeen: true });
        const qs = res.quizQuestions || [];
        if (!qs.length) {
          renderSubjectHub(mainEl, subjectKey);
          return;
        }
        const notice = res.offline ? '<div class="qz-offline-notice">⚠️ ' + esc(res.offlineNotice) + '</div>' : '<div class="qz-live-source-bar">🌐 Fresh from: ' + esc((res.sources || []).join(' · ')) + '</div>';
        mainEl.innerHTML = notice + '<div id="qzSubjWebQuizInner"></div>';
        QZEngine.mount(mainEl.querySelector('#qzSubjWebQuizInner'), {
          title: customTopic ? customTopic.slice(0, 34) : (sub.name + ' · Live Web Quiz'),
          eyebrow: '🌐 LIVE INTERNET · ' + sub.name.toUpperCase(),
          mode: 'web-topic',
          subject: subjectKey,
          difficulty: 'web',
          questions: qs,
          timerPerQ: 0,
          enableLifelines: true,
          accent: sub.color,
          backHref: sub.hubUrl,
          backLabel: '← ' + sub.shortName + ' Hub',
          onRestart: function () { launchSubjectWebQuiz(customTopic); },
          onQuit: function () { renderSubjectHub(mainEl, subjectKey); }
        });
        global.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function renderSubjNetCards(articles) {
        const grid = mainEl.querySelector('#qzSubjNetGrid');
        if (!grid) return;
        if (!articles || !articles.length) {
          grid.innerHTML = '<div class="qz-card qz-muted-box">Tap “Fetch New Articles” to load live ' + esc(sub.name) + ' facts from Wikipedia.</div>';
          return;
        }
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
              '<p class="qz-muted">' + esc((a.summary || '').slice(0, 200)) + '</p>' +
              '<div class="qz-net-card-foot">' +
                (a.url ? '<a class="qz-source-link sm" style="margin:0" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">📚 ' + esc(a.source || 'Source') + ' ↗</a>' : '') +
                '<button type="button" class="qz-btn primary sm" data-subj-quiz="' + idx + '">⚡ Quiz Me</button>' +
              '</div>' +
            '</article>'
          );
        }).join('');

        grid.querySelectorAll('[data-subj-quiz]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const art = articles[Number(btn.getAttribute('data-subj-quiz'))];
            if (art) launchSubjectWebQuiz(art.title);
          });
        });
      }

      async function loadSubjectInternetFeed(fresh, loadMore) {
        const QZInternet = global.QZInternet;
        const srcEl = mainEl.querySelector('#qzSubjNetSources');
        if (!QZInternet) return;
        if (subjArticles.length) renderSubjNetCards(subjArticles);
        try {
          if (loadMore) {
            const cfg = QZInternet.SECTION_CONFIGS[subjectKey];
            const queryList = (cfg && cfg.wikiQueries) || [sub.name];
            const q = queryList[(subjOffset / 12) % queryList.length];
            const extra = await QZInternet.searchWikipedia(q, { limit: 12, offset: subjOffset, fresh: true, tag: sub.name });
            subjOffset += 12;
            const seen = new Set(subjArticles.map(function (a) { return a.title.toLowerCase(); }));
            extra.forEach(function (a) { if (a.title && a.summary && !seen.has(a.title.toLowerCase())) subjArticles.push(a); });
          } else {
            const sec = await QZInternet.getSectionKnowledge(subjectKey, { fresh: !!fresh, limit: 12, quizCount: 10 });
            if (sec && Array.isArray(sec.articles) && sec.articles.length) {
              subjArticles = sec.articles;
            }
            if (srcEl && sec && sec.sources && sec.sources.length) {
              srcEl.textContent = '● Live from ' + sec.sources.join(' · ') + ' — tap any card to read or quiz yourself!';
            }
          }
          renderSubjNetCards(subjArticles);
        } catch (e) {
          if (srcEl) srcEl.textContent = 'Showing highlighted ' + sub.name + ' facts — tap “Fetch New Articles” to refresh live from Wikipedia.';
          renderSubjNetCards(subjArticles);
        }
      }

      renderSubjNetCards(subjArticles);
      loadSubjectInternetFeed(false, false);

      const playWebBtn = mainEl.querySelector('#qzPlaySubjWebQuiz');
      if (playWebBtn) playWebBtn.addEventListener('click', function () { QZ.sound.play('click'); launchSubjectWebQuiz(''); });
      const refNetBtn = mainEl.querySelector('#qzRefreshSubjNet');
      if (refNetBtn) refNetBtn.addEventListener('click', function () { subjOffset = 0; loadSubjectInternetFeed(true, false); });
      const moreNetBtn = mainEl.querySelector('#qzLoadMoreSubjWeb');
      if (moreNetBtn) moreNetBtn.addEventListener('click', function () { loadSubjectInternetFeed(true, true); });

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
            eyebrow: '🎯 WEAK SPOTS REVIEW',
            mode: 'mistakes',
            subject: subjectKey,
            difficulty: 'review',
            questions: missed,
            timerPerQ: 0,
            accent: sub.color,
            backHref: sub.hubUrl,
            backLabel: '← ' + sub.shortName + ' Hub',
            onQuit: function () { renderSubjectHub(mainEl, subjectKey); }
          });
        });
      }
    }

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
        eyebrow: '🎯 WEAK SPOTS REVIEW',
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

    document.title = sub.name + ' — ' + meta.label + ' Live Quiz | QZ';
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

      mainEl.innerHTML =
        '<div class="qz-shell-narrow">' +
          '<section class="qz-card qz-panel-pad" style="padding:clamp(22px,4vw,34px)">' +
            '<div class="qz-arena-top">' +
              '<span class="qz-chip accent">' + sub.icon + ' ' + esc(sub.name.toUpperCase()) + ' · ' + meta.badge + ' · LIVE WEB</span>' +
              '<a class="qz-link-btn" href="' + esc(sub.hubUrl) + '">Switch difficulty</a>' +
            '</div>' +
            '<h1 style="margin:10px 0 8px;font-size:clamp(1.8rem,4vw,2.6rem);letter-spacing:-.045em">' + esc(sub.name) + ' — ' + esc(meta.label) + '</h1>' +
            '<p class="qz-muted" style="margin:0 0 20px">' + esc(meta.desc) + ' Every session fetches brand-new questions directly from the internet.</p>' +
            '<div class="qz-result-metrics">' +
              '<div class="qz-metric"><strong>∞ Live Web</strong><span>Fresh every round</span></div>' +
              '<div class="qz-metric"><strong>' + (best ? best.bestScore + '/' + best.bestTotal : '—') + '</strong><span>Your best score</span></div>' +
              '<div class="qz-metric"><strong>' + (best ? best.bestPct + '%' : '—') + '</strong><span>Top accuracy</span></div>' +
              '<div class="qz-metric"><strong>📚 Included</strong><span>Clear explanations &amp; links</span></div>' +
            '</div>' +
            '<div class="qz-settings-strip" style="margin:0 0 20px">' +
              '<div class="qz-setting-group">' +
                '<label>Questions</label>' +
                '<div class="qz-segmented">' +
                  '<button type="button" class="qz-seg-btn' + (String(prefs.count) === '5' ? ' active' : '') + '" data-c="5">5 Quick</button>' +
                  '<button type="button" class="qz-seg-btn' + (String(prefs.count) === '10' ? ' active' : '') + '" data-c="10">10 Standard</button>' +
                  '<button type="button" class="qz-seg-btn' + (String(prefs.count) === 'all' ? ' active' : '') + '" data-c="all">12 Full</button>' +
                '</div>' +
              '</div>' +
              '<div class="qz-setting-group">' +
                '<label>Play style</label>' +
                '<div class="qz-segmented">' +
                  '<button type="button" class="qz-seg-btn' + (prefs.pace === 'classic' ? ' active' : '') + '" data-p="classic">🌿 Relaxed</button>' +
                  '<button type="button" class="qz-seg-btn' + (prefs.pace === 'timed' ? ' active' : '') + '" data-p="timed">⏱ Timed</button>' +
                  '<button type="button" class="qz-seg-btn' + (prefs.pace === 'blitz' ? ' active' : '') + '" data-p="blitz">⚡ 15s Blitz</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="qz-action-row">' +
              '<button type="button" class="qz-btn primary" id="qzStartDedicated" style="flex:1;min-width:min(100%,200px)">▶ Play Fresh ' + esc(meta.label) + ' Quiz →</button>' +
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

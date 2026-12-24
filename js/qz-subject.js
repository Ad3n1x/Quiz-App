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
        (freshProfile.missed.filter(function (m) { return m.subject === subjectKey; }).length > 0
          ? '<section class="qz-card qz-panel-pad" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">' +
              '<div><strong>🎯 You have ' + freshProfile.missed.filter(function (m) { return m.subject === subjectKey; }).length + ' saved weak spot(s) in ' + esc(sub.name) + '</strong>' +
              '<p class="qz-muted" style="margin:4px 0 0;font-size:.88rem">Turn past misses into permanent mastery.</p></div>' +
              '<button type="button" class="qz-btn gold" id="qzDrillSubjMissed">Drill ' + esc(sub.shortName) + ' Weak Spots →</button>' +
            '</section>'
          : '');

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

/* QZ Engine — Unified accessible, keyboard-first, tactile Quiz Gameplay & Review Engine. */
(function (global) {
  'use strict';

  const QZ = global.QZ;
  const esc = QZ.escapeHtml;
  const LETTERS = ['A', 'B', 'C', 'D'];

  let activeCleanup = null;

  function stopActive() {
    if (typeof activeCleanup === 'function') {
      const fn = activeCleanup;
      activeCleanup = null;
      try { fn(); } catch (e) {}
    }
  }

  document.addEventListener('qz:before-navigate', stopActive);

  function shuffleQuestionOptions(q) {
    if (!q || !Array.isArray(q.a) || q.a.length < 2) return { ...q };
    const pairs = q.a.map(function (text, idx) {
      return { text: text, isCorrect: idx === q.correct };
    });
    const shuffled = QZ.shuffle(pairs);
    const newCorrect = shuffled.findIndex(function (p) { return p.isCorrect; });
    return {
      id: q.id,
      q: q.q,
      a: shuffled.map(function (p) { return p.text; }),
      correct: newCorrect,
      why: q.why || '',
      hint: q.hint || '',
      subject: q.subject || 'general',
      difficulty: q.difficulty || 'mixed',
      topic: q.topic || '',
      source: q.source || null
    };
  }

  function mount(container, config) {
    stopActive();
    if (!container) return;

    const opts = Object.assign({
      title: 'QZ Quiz',
      eyebrow: 'QUIZ ARENA',
      mode: 'subject', // 'subject' | 'daily' | 'blitz' | 'mistakes' | 'custom'
      subject: 'general',
      difficulty: 'standard',
      questions: [],
      timerPerQ: 0,       // 0 = untimed, >0 = seconds per question
      totalTimerSec: 0,   // >0 = global countdown (e.g. 60s Blitz)
      totalTimeLimit: 0,  // alias for totalTimerSec
      passingScore: 0,    // percentage 0..100 (optional for custom quizzes)
      shuffleOptions: false,
      enableLifelines: true,
      accent: '#a4f2d6',
      duelTarget: null,  // { score, total, from|name }
      backHref: './index.html',
      backLabel: 'Back to Hub',
      onRestart: null,
      onQuit: null,
      onFinish: null,
      extraResultHtml: '',
      shareMode: 'subject'
    }, config || {});

    if (!opts.totalTimerSec && opts.totalTimeLimit > 0) {
      opts.totalTimerSec = opts.totalTimeLimit;
    }

    let questions = (opts.questions || []).map(function (q) {
      const normalized = {
        id: q.id || QZ.uid('q_'),
        q: q.q || q.question || '',
        a: (q.a || q.options || []).slice(0, 4).map(String),
        correct: typeof q.correct === 'number' ? q.correct : (typeof q.correctIndex === 'number' ? q.correctIndex : 0),
        why: q.why || q.explanation || '',
        hint: q.hint || '',
        subject: q.subject || opts.subject || 'general',
        difficulty: q.difficulty || opts.difficulty || 'standard',
        topic: q.topic || '',
        source: q.source || null
      };
      return opts.shuffleOptions ? shuffleQuestionOptions(normalized) : normalized;
    });
    let extraBlitzPool = [];
    let fetchingBlitzRefill = false;
    function triggerBlitzInternetRefill() {
      if (fetchingBlitzRefill) return;
      if (typeof opts.onFetchMoreBlitz === 'function') {
        fetchingBlitzRefill = true;
        Promise.resolve(opts.onFetchMoreBlitz()).then(function (more) {
          if (Array.isArray(more) && more.length) {
            const existingIds = new Set(questions.concat(extraBlitzPool).map(function (x) { return x.id; }));
            const fresh = more.filter(function (x) { return x && x.q && Array.isArray(x.a) && !existingIds.has(x.id); }).map(function (q) {
              return {
                id: q.id || QZ.uid('q_web_'),
                q: q.q || q.question || '',
                a: (q.a || q.options || []).slice(0, 4).map(String),
                correct: typeof q.correct === 'number' ? q.correct : 0,
                why: q.why || q.explanation || '',
                hint: q.hint || '',
                subject: q.subject || opts.subject || 'general',
                difficulty: q.difficulty || 'mixed',
                topic: q.topic || '',
                source: q.source || null
              };
            });
            extraBlitzPool = extraBlitzPool.concat(QZ.shuffle(fresh));
          }
        }).catch(function () {}).finally(function () {
          fetchingBlitzRefill = false;
        });
      } else if (global.QZInternet && typeof global.QZInternet.generateFreshInternetQuiz === 'function') {
        fetchingBlitzRefill = true;
        global.QZInternet.generateFreshInternetQuiz({ subject: 'mixed', count: 12 }).then(function (res) {
          const more = (res && res.quizQuestions) || [];
          if (more.length) extraBlitzPool = extraBlitzPool.concat(QZ.shuffle(more));
        }).catch(function () {}).finally(function () {
          fetchingBlitzRefill = false;
        });
      }
    }

    if (!questions.length) {
      container.innerHTML =
        '<div class="qz-shell-narrow"><div class="qz-card qz-empty-box">' +
          '<span>📭</span><h2>No questions available</h2><p>Head back and pick another quiz mode.</p>' +
          '<a class="qz-btn primary" href="' + esc(opts.backHref) + '">← ' + esc(opts.backLabel) + '</a>' +
        '</div></div>';
      return;
    }

    let index = 0;
    let score = 0;
    let combo = 0;
    let bestCombo = 0;
    let fastAnswer = false;
    let answered = false;
    let eliminated = new Set();
    let answers = [];
    let lifelines = { fifty: true, hint: true, extraTime: true };
    let hintVisible = false;

    // Timers
    let qTimeLeft = opts.timerPerQ;
    let qTimerId = null;
    let qDeadline = 0;
    let lastTickSec = -1;

    let globalTimeLeft = opts.totalTimerSec;
    let globalTimerId = null;
    let globalDeadline = 0;
    let questionStartTs = 0;
    let quizStartTs = Date.now();
    let finished = false;
    let quitConfirming = false;
    let reviewFilter = 'all';

    function clearTimers() {
      clearInterval(qTimerId); qTimerId = null;
      clearInterval(globalTimerId); globalTimerId = null;
    }

    function cleanup() {
      clearTimers();
      document.removeEventListener('keydown', onKeyDown);
    }
    activeCleanup = cleanup;

    function getComboMultiplier() {
      if (combo >= 5) return 2;
      if (combo >= 3) return 1.5;
      return 1;
    }

    function renderPlay() {
      quitConfirming = false;
      eliminated = new Set();
      hintVisible = false;
      answered = false;
      const q = questions[index];
      const total = questions.length;
      const pct = Math.round((index / total) * 100);
      const bm = QZ.isBookmarked(q.id);
      const segTrackHtml = questions.map(function (_, si) {
        let cls = 'qz-run-seg';
        if (si < answers.length) cls += answers[si].isCorrect ? ' ok' : ' miss';
        else if (si === index) cls += ' current';
        return '<span class="' + cls + '"></span>';
      }).join('');

      const showLifelines = opts.enableLifelines && opts.mode !== 'blitz';
      const hasHintText = !!(q.hint && q.hint.trim());

      container.innerHTML =
        '<div class="qz-shell-narrow">' +
          '<div class="qz-quiz-topbar">' +
            '<button type="button" class="qz-back-chip" id="qzExitBtn">✕ Exit quiz</button>' +
            '<div class="qz-quiz-tags">' +
              '<span class="qz-chip accent">' + esc(opts.eyebrow) + '</span>' +
              (opts.difficulty && opts.difficulty !== 'standard' && opts.difficulty !== 'review'
                ? '<span class="qz-chip">' + esc(opts.difficulty.toUpperCase()) + '</span>' : '') +
            '</div>' +
            '<div class="qz-hud-pills">' +
              '<span class="qz-hud-pill" id="qzScorePill">⚡ <strong>' + score + '</strong> <small>pts</small></span>' +
              '<span class="qz-hud-pill streak-pill' + (combo >= 2 ? ' hot' : '') + '" id="qzStreakPill">🔥 <strong>' + combo + '</strong></span>' +
              (opts.totalTimerSec > 0
                ? '<span class="qz-hud-pill timer-pill" id="qzGlobalTimer">⏱ <strong>' + formatSec(globalTimeLeft) + '</strong></span>'
                : (opts.timerPerQ > 0 ? '<span class="qz-hud-pill timer-pill" id="qzQTimer">⏱ <strong>' + formatSec(qTimeLeft) + '</strong></span>' : '')) +
            '</div>' +
          '</div>' +
          '<div id="qzQuitConfirmBar" class="qz-inline-confirm hidden" role="alert">' +
            '<span>Leave this run? Your current round won’t be scored.</span>' +
            '<div class="qz-inline-confirm-btns"><button type="button" class="qz-btn danger sm" id="qzConfirmQuit">Leave quiz</button><button type="button" class="qz-btn secondary sm" id="qzCancelQuit">Keep playing</button></div>' +
          '</div>' +
          '<div class="qz-card qz-play-card">' +
            '<div class="qz-progress-row">' +
              '<span id="qzCounter">QUESTION <strong>' + (index + 1) + '</strong> / ' + total + '</span>' +
              '<span class="qz-muted">' + esc(opts.title) + '</span>' +
            '</div>' +
            '<div class="qz-run-segs" role="progressbar" aria-valuenow="' + (index + 1) + '" aria-valuemin="1" aria-valuemax="' + total + '">' + segTrackHtml + '</div>' +
            (opts.timerPerQ > 0
              ? '<div class="qz-timer-track"><span id="qzTimerBarFill" style="width:100%"></span></div>'
              : '') +
            (showLifelines
              ? '<div class="qz-lifelines" aria-label="Free in-quiz lifelines">' +
                  '<button type="button" class="qz-lifeline-btn" id="qzLife50" ' + (!lifelines.fifty ? 'disabled' : '') + ' title="Eliminate two wrong answers (Shortcut: F)">✂️ 50:50 <kbd>F</kbd></button>' +
                  (hasHintText ? '<button type="button" class="qz-lifeline-btn" id="qzLifeHint" ' + (!lifelines.hint ? 'disabled' : '') + ' title="Reveal a subtle hint (Shortcut: H)">💡 Hint <kbd>H</kbd></button>' : '') +
                  (opts.timerPerQ > 0 ? '<button type="button" class="qz-lifeline-btn" id="qzLifeTime" ' + (!lifelines.extraTime ? 'disabled' : '') + ' title="Add +15 seconds (Shortcut: T)">⏱ +15s <kbd>T</kbd></button>' : '') +
                '</div>'
              : '') +
            '<div class="qz-question-head">' +
              '<h2 id="qzQuestionText" class="qz-question-title">' + esc(q.q) + '</h2>' +
              '<button type="button" class="qz-icon-btn sm' + (bm ? ' active' : '') + '" id="qzBookmarkBtn" aria-label="Bookmark this question" title="Save question for review">' + (bm ? '★' : '☆') + '</button>' +
            '</div>' +
            '<div id="qzHintBox" class="qz-hint-box hidden" role="note">💡 <strong>Hint:</strong> <span id="qzHintText"></span></div>' +
            '<div class="qz-options-grid" id="qzOptionsGrid" role="group" aria-label="Answer choices">' +
              q.a.map(function (opt, i) {
                return (
                  '<button type="button" class="qz-option-btn" data-color="' + i + '" data-opt-idx="' + i + '">' +
                    '<span class="qz-opt-key" aria-hidden="true">' + LETTERS[i] + '</span>' +
                    '<span class="qz-opt-text">' + esc(opt) + '</span>' +
                    '<span class="qz-opt-status" aria-hidden="true"></span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
            '<div id="qzFeedbackBox" class="qz-feedback-box hidden" role="status" aria-live="polite"></div>' +
            '<div class="qz-play-actions">' +
              '<span class="qz-key-hint">Keys <kbd>A</kbd>–<kbd>D</kbd> or <kbd>1</kbd>–<kbd>4</kbd> to answer · <kbd>Enter</kbd> to continue</span>' +
              '<button type="button" class="qz-btn primary" id="qzNextBtn" disabled>' +
                (index === total - 1 ? 'See my results →' : 'Next question →') +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      // Bind exit & inline confirmation
      const exitBtn = container.querySelector('#qzExitBtn');
      const confirmBar = container.querySelector('#qzQuitConfirmBar');
      exitBtn.addEventListener('click', function () {
        if (answered && index === questions.length - 1) return;
        quitConfirming = !quitConfirming;
        confirmBar.classList.toggle('hidden', !quitConfirming);
      });
      container.querySelector('#qzConfirmQuit').addEventListener('click', function () {
        clearTimers();
        if (opts.onQuit) opts.onQuit();
        else location.href = opts.backHref;
      });
      container.querySelector('#qzCancelQuit').addEventListener('click', function () {
        quitConfirming = false;
        confirmBar.classList.add('hidden');
      });

      // Bookmark toggle
      const bmBtn = container.querySelector('#qzBookmarkBtn');
      bmBtn.addEventListener('click', function () {
        const added = QZ.toggleBookmark(q);
        bmBtn.textContent = added ? '★' : '☆';
        bmBtn.classList.toggle('active', added);
        QZ.toast(added ? 'Question bookmarked for review' : 'Removed from bookmarks');
      });

      // Option buttons
      const optBtns = [...container.querySelectorAll('.qz-option-btn')];
      optBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = Number(btn.getAttribute('data-opt-idx'));
          chooseOption(idx);
        });
      });

      // Lifelines
      const life50 = container.querySelector('#qzLife50');
      if (life50) life50.addEventListener('click', useFiftyFifty);
      const lifeHint = container.querySelector('#qzLifeHint');
      if (lifeHint) lifeHint.addEventListener('click', useHint);
      const lifeTime = container.querySelector('#qzLifeTime');
      if (lifeTime) lifeTime.addEventListener('click', useExtraTime);

      // Next button
      container.querySelector('#qzNextBtn').addEventListener('click', goNext);

      // Start question timing
      questionStartTs = Date.now();
      if (opts.timerPerQ > 0) startQuestionTimer();
      else if (opts.totalTimerSec <= 0) {
        setTimeout(function () {
          const firstBtn = container.querySelector('.qz-option-btn:not(:disabled)');
          if (firstBtn && !answered) firstBtn.focus({ preventScroll: true });
        }, 40);
      }
    }

    function formatSec(s) {
      const sec = Math.max(0, Math.ceil(s));
      const m = Math.floor(sec / 60);
      const r = sec % 60;
      return m > 0 ? (m + ':' + String(r).padStart(2, '0')) : (r + 's');
    }

    function startQuestionTimer() {
      clearInterval(qTimerId);
      qTimeLeft = opts.timerPerQ;
      qDeadline = Date.now() + qTimeLeft * 1000;
      lastTickSec = -1;
      updateQuestionTimerUI();
      qTimerId = setInterval(function () {
        if (answered || finished) { clearInterval(qTimerId); return; }
        const remMs = qDeadline - Date.now();
        qTimeLeft = Math.max(0, remMs / 1000);
        const secInt = Math.ceil(qTimeLeft);
        if (secInt <= 3 && secInt > 0 && secInt !== lastTickSec) {
          lastTickSec = secInt;
          QZ.sound.play('tick');
        }
        updateQuestionTimerUI();
        if (remMs <= 0) {
          clearInterval(qTimerId);
          handleTimeout();
        }
      }, 150);
    }

    function updateQuestionTimerUI() {
      const pill = container.querySelector('#qzQTimer strong');
      const bar = container.querySelector('#qzTimerBarFill');
      if (pill) pill.textContent = formatSec(qTimeLeft);
      if (bar) {
        const ratio = Math.max(0, Math.min(1, qTimeLeft / opts.timerPerQ));
        bar.style.width = (ratio * 100) + '%';
        bar.classList.toggle('urgent', qTimeLeft <= 5);
      }
      const pillWrap = container.querySelector('#qzQTimer');
      if (pillWrap) pillWrap.classList.toggle('urgent', qTimeLeft <= 5);
    }

    function startGlobalTimer() {
      if (opts.totalTimerSec <= 0) return;
      clearInterval(globalTimerId);
      globalDeadline = Date.now() + opts.totalTimerSec * 1000;
      triggerBlitzInternetRefill();
      globalTimerId = setInterval(function () {
        if (finished) { clearInterval(globalTimerId); return; }
        const remMs = globalDeadline - Date.now();
        globalTimeLeft = Math.max(0, remMs / 1000);
        const pill = container.querySelector('#qzGlobalTimer');
        if (pill) {
          const strongEl = pill.querySelector('strong');
          if (strongEl) strongEl.textContent = formatSec(globalTimeLeft);
          pill.classList.toggle('urgent', globalTimeLeft <= 10);
        }
        const secInt = Math.ceil(globalTimeLeft);
        if (secInt <= 5 && secInt > 0 && secInt !== lastTickSec) {
          lastTickSec = secInt;
          QZ.sound.play('tick');
        }
        if (remMs <= 0) {
          clearInterval(globalTimerId);
          finishQuiz(true);
        }
      }, 150);
    }

    function useFiftyFifty() {
      if (answered || !lifelines.fifty) return;
      const q = questions[index];
      const wrongIndices = [];
      q.a.forEach(function (_, i) { if (i !== q.correct) wrongIndices.push(i); });
      const toHide = QZ.shuffle(wrongIndices).slice(0, 2);
      toHide.forEach(function (i) { eliminated.add(i); });
      lifelines.fifty = false;
      QZ.sound.play('lifeline');
      toHide.forEach(function (i) {
        const btn = container.querySelector('.qz-option-btn[data-opt-idx="' + i + '"]');
        if (btn) { btn.disabled = true; btn.classList.add('eliminated'); }
      });
      const btn50 = container.querySelector('#qzLife50');
      if (btn50) btn50.disabled = true;
      QZ.toast('50:50 used — two wrong options removed');
    }

    function useHint() {
      if (answered || !lifelines.hint) return;
      const q = questions[index];
      if (!q.hint) return;
      lifelines.hint = false;
      hintVisible = true;
      QZ.sound.play('lifeline');
      const box = container.querySelector('#qzHintBox');
      const txt = container.querySelector('#qzHintText');
      const btnH = container.querySelector('#qzLifeHint');
      if (txt) txt.textContent = q.hint;
      if (box) box.classList.remove('hidden');
      if (btnH) btnH.disabled = true;
    }

    function useExtraTime() {
      if (answered || !lifelines.extraTime || opts.timerPerQ <= 0) return;
      lifelines.extraTime = false;
      qDeadline += 15000;
      qTimeLeft += 15;
      QZ.sound.play('lifeline');
      updateQuestionTimerUI();
      const btnT = container.querySelector('#qzLifeTime');
      if (btnT) btnT.disabled = true;
      QZ.toast('+15 seconds added!');
    }

    function handleTimeout() {
      if (answered || finished) return;
      revealAnswer(-1, true);
    }

    function chooseOption(choiceIdx) {
      if (answered || finished || eliminated.has(choiceIdx)) return;
      QZ.sound.play('click');
      revealAnswer(choiceIdx, false);
    }

    function revealAnswer(chosenIndex, timedOut) {
      if (answered || finished) return;
      answered = true;
      clearInterval(qTimerId);

      const q = questions[index];
      const elapsedSec = (Date.now() - questionStartTs) / 1000;
      const isCorrect = !timedOut && chosenIndex === q.correct;
      let earnedBase = 0;
      let speedBonus = 0;
      let streakBonus = 0;

      if (isCorrect) {
        score += 1;
        combo += 1;
        if (combo > bestCombo) bestCombo = combo;
        earnedBase = 100;
        if (elapsedSec <= 4.5) {
          speedBonus = 25;
          fastAnswer = true;
        }
        const mult = getComboMultiplier();
        streakBonus = mult > 1 ? Math.round(earnedBase * (mult - 1)) : 0;
        QZ.sound.play('correct', combo);
      } else {
        combo = 0;
        QZ.sound.play('wrong');
      }

      const earnedTotal = earnedBase + speedBonus + streakBonus;

      const record = {
        questionObj: q,
        question: q.q,
        options: q.a.slice(),
        chosenIndex: chosenIndex,
        correctIndex: q.correct,
        timedOut: timedOut,
        isCorrect: isCorrect,
        elapsedSec: Math.round(elapsedSec * 10) / 10,
        xpEarned: earnedTotal
      };
      answers.push(record);

      // Update option visual states
      const optBtns = [...container.querySelectorAll('.qz-option-btn')];
      optBtns.forEach(function (btn, i) {
        btn.disabled = true;
        const statusSpan = btn.querySelector('.qz-opt-status');
        if (i === q.correct) {
          btn.classList.add('correct');
          if (statusSpan) statusSpan.textContent = '✓';
        } else if (i === chosenIndex && !timedOut) {
          btn.classList.add('wrong');
          if (statusSpan) statusSpan.textContent = '✗';
        } else {
          btn.classList.add('dimmed');
        }
      });

      // Update HUD live
      const scorePill = container.querySelector('#qzScorePill strong');
      if (scorePill) scorePill.textContent = String(score);
      const streakPill = container.querySelector('#qzStreakPill');
      if (streakPill) {
        streakPill.querySelector('strong').textContent = String(combo);
        streakPill.classList.toggle('hot', combo >= 2);
      }
      const progFill = container.querySelector('#qzProgressFill');
      if (progFill) progFill.style.width = Math.round(((index + 1) / questions.length) * 100) + '%';

      // Immediate Pedagogical Feedback Box
      const fb = container.querySelector('#qzFeedbackBox');
      if (fb) {
        fb.className = 'qz-feedback-box show ' + (isCorrect ? 'is-correct' : timedOut ? 'is-timeout' : 'is-wrong');
        const badgeText = isCorrect
          ? (combo >= 3 ? '🔥 ' + combo + ' in a row! (+' + earnedTotal + ' XP)' : '✓ Correct! (+' + earnedTotal + ' XP)')
          : (timedOut ? '⏱ Time’s up!' : '✗ Not quite!');
        const detailText = isCorrect
          ? (q.why || 'Great recall!')
          : (q.why ? ('Correct answer: ' + q.a[q.correct] + ' — ' + q.why) : ('Correct answer: ' + q.a[q.correct]));
        const speedTag = speedBonus > 0 ? '<span class="qz-speed-chip">⚡ Fast +25 XP</span>' : '';
        const sourceHtml = (q.source && q.source.url)
          ? '<div class="qz-fb-source"><a class="qz-source-link" href="' + esc(q.source.url) + '" target="_blank" rel="noopener noreferrer">📚 Learn more · ' + esc(q.source.label || 'Read source') + ' ↗</a></div>'
          : '';
        fb.innerHTML =
          '<div class="qz-fb-top"><strong>' + esc(badgeText) + '</strong>' + speedTag + '</div>' +
          '<p>' + esc(detailText) + '</p>' +
          sourceHtml;
      }

      const nextBtn = container.querySelector('#qzNextBtn');
      if (nextBtn) {
        nextBtn.disabled = false;
        nextBtn.textContent = (opts.totalTimerSec > 0 && index >= questions.length - 1)
          ? 'See my results →'
          : (index === questions.length - 1 ? 'See my results →' : 'Next question →');
        nextBtn.focus({ preventScroll: true });
      }
    }

    function goNext() {
      if (!answered || finished) return;
      QZ.sound.play('click');
      if (opts.totalTimerSec > 0) {
        if (index < questions.length - 1) {
          if (index >= questions.length - 3) triggerBlitzInternetRefill();
          index += 1;
          renderPlay();
        } else {
          triggerBlitzInternetRefill();
          const extra = extraBlitzPool.length
            ? extraBlitzPool.splice(0, 12)
            : QZ.shuffle(questions).slice(0, 12);
          questions = questions.concat(extra);
          index += 1;
          renderPlay();
        }
      } else if (index < questions.length - 1) {
        index += 1;
        renderPlay();
      } else {
        finishQuiz(false);
      }
    }

    function finishQuiz(globalTimeUp) {
      if (finished) return;
      finished = true;
      clearTimers();

      const totalAnswered = answers.length;
      const scoreTotal = opts.totalTimerSec > 0 ? totalAnswered : questions.length;
      const accuracyPct = scoreTotal > 0 ? Math.round((score / scoreTotal) * 100) : 0;
      const durationSec = Math.max(1, Math.round((Date.now() - quizStartTs) / 1000));

      // Bonus XP for completion & accuracy
      const accuracyBonus = Math.round(accuracyPct * 1.5);
      const perfectBonus = (scoreTotal >= 5 && score === scoreTotal) ? 150 : 0;
      const streakBonusXp = Math.min(60, bestCombo * 10);
      const totalXpEarned = (score * 100) + answers.reduce(function (s, a) {
        return s + (a.xpEarned > 100 ? a.xpEarned - 100 : 0);
      }, 0) + accuracyBonus + perfectBonus + streakBonusXp;

      const summary = {
        title: opts.title,
        mode: opts.mode,
        subject: opts.subject,
        difficulty: opts.difficulty,
        dayKey: opts.dayKey || QZ.todayKey(),
        score: score,
        total: scoreTotal,
        accuracyPct: accuracyPct,
        bestCombo: bestCombo,
        fastAnswer: fastAnswer,
        durationSec: durationSec,
        xpEarned: totalXpEarned,
        answers: answers,
        globalTimeUp: !!globalTimeUp
      };

      const saveResult = QZ.recordQuizRun(summary);
      const profile = saveResult.profile;
      if (opts.mode === 'daily' && typeof QZ.addDailyLocalScore === 'function') {
        QZ.addDailyLocalScore(summary.dayKey, {
          name: QZ.getPlayerName() || 'You',
          score: summary.score,
          total: summary.total,
          timeSec: summary.durationSec,
          ts: Date.now()
        });
      }

      if (accuracyPct >= 80 || (scoreTotal >= 5 && score === scoreTotal)) {
        QZ.celebrateConfetti();
        QZ.sound.play('perfect');
      } else {
        QZ.sound.play('finish');
      }

      renderResults(summary, saveResult, profile);

      if (typeof opts.onFinish === 'function') {
        try { opts.onFinish(summary, saveResult); } catch (e) {}
      }
    }

    function getVerdictText(scoreVal, totalVal, pct) {
      if (totalVal >= 5 && scoreVal === totalVal) return { title: 'Flawless Victory!', msg: 'Every single answer nailed. Certified big brain energy.', badge: '💎 PERFECT SCORE' };
      if (pct >= 80) return { title: 'Sharp Performance!', msg: 'Strong recall and solid instincts across the board.', badge: '⚡ QUICK THINKER' };
      if (pct >= 60) return { title: 'Solid Run!', msg: 'Good foundation — review your misses below to lock them in.', badge: '🧠 STRONG CONTENDER' };
      if (pct >= 40) return { title: 'Warm-Up Complete', msg: 'Every missed question is now in your Mistakes Book for easy practice.', badge: '📈 BUILDING MOMENTUM' };
      return { title: 'First Rep in the Books', msg: 'Review the explanations below, then run it back stronger!', badge: '🚀 COMEBACK LOADING' };
    }

    function renderResults(summary, saveResult, profile) {
      const pct = summary.accuracyPct;
      const verdict = getVerdictText(summary.score, summary.total, pct);
      const missedAnswers = summary.answers.filter(function (a) { return !a.isCorrect; });
      const passedCustom = opts.passingScore > 0 ? pct >= opts.passingScore : null;
      const emojiGrid = QZ.makeEmojiGrid(summary.answers);
      const visualTilesHtml = summary.answers.map(function (a, i) {
        return '<span class="qz-tile-dot ' + (a.isCorrect ? 'ok' : 'miss') + '" title="Q' + (i + 1) + ': ' + (a.isCorrect ? 'Correct' : 'Missed') + '">' + (a.isCorrect ? '✓' : '✗') + '</span>';
      }).join('');
      const ringCircumference = 2 * Math.PI * 44;
      const ringOffset = ringCircumference * (1 - pct / 100);

      // Duel comparison banner if challenged by a friend!
      let duelHtml = '';
      if (opts.duelTarget && typeof opts.duelTarget.score === 'number') {
        const targetScore = opts.duelTarget.score;
        const rivalName = opts.duelTarget.from || opts.duelTarget.name || 'Your friend';
        if (summary.score > targetScore) {
          duelHtml = '<div class="qz-duel-banner won">🏆 <strong>You beat ' + esc(rivalName) + '’s score of ' + targetScore + '!</strong> Bragging rights secured.</div>';
        } else if (summary.score === targetScore) {
          duelHtml = '<div class="qz-duel-banner tied">🤝 <strong>It’s a tie at ' + summary.score + '/' + summary.total + '!</strong> One more round settles it.</div>';
        } else {
          duelHtml = '<div class="qz-duel-banner lost">🔥 <strong>' + esc(rivalName) + ' scored ' + targetScore + '/' + (opts.duelTarget.total || summary.total) + '.</strong> You got ' + summary.score + ' — run it back?</div>';
        }
      }

      // Level up / personal best banners
      const isWebRun = opts.mode === 'daily-web' || opts.mode === 'web-topic' || summary.answers.some(function (a) { return a.questionObj && a.questionObj.source; });
      const highlightChips = [];
      if (isWebRun) highlightChips.push('<span class="qz-achip mint">🧠 +' + summary.total + ' Web Facts Learned · Total ' + (profile.webFactsLearned || summary.total) + '</span>');
      if (saveResult.newPersonalBest) highlightChips.push('<span class="qz-achip gold">🏆 NEW PERSONAL BEST</span>');
      if (saveResult.leveledUp) highlightChips.push('<span class="qz-achip mint">🎉 LEVEL UP · ' + esc(saveResult.rank.current.title) + '</span>');
      if (passedCustom === true) highlightChips.push('<span class="qz-achip mint">✓ PASSED (' + pct + '% ≥ ' + opts.passingScore + '%)</span>');
      if (passedCustom === false) highlightChips.push('<span class="qz-achip rose">Target ' + opts.passingScore + '% — try again!</span>');
      if (saveResult.redeemedCount > 0) highlightChips.push('<span class="qz-achip gold">🛡️ ' + saveResult.redeemedCount + ' Weak Spot Mastered</span>');

      container.innerHTML =
        '<div class="qz-shell-narrow">' +
          '<div class="qz-card qz-result-card">' +
            '<div class="qz-result-hero">' +
              '<div class="qz-score-ring-wrap" aria-label="Score ' + summary.score + ' out of ' + summary.total + ', ' + pct + ' percent">' +
                '<svg class="qz-score-ring" viewBox="0 0 100 100" aria-hidden="true">' +
                  '<circle class="qz-ring-bg" cx="50" cy="50" r="44"></circle>' +
                  '<circle class="qz-ring-fg' + (pct >= 80 ? ' high' : pct >= 50 ? ' mid' : ' low') + '" cx="50" cy="50" r="44" stroke-dasharray="' + ringCircumference.toFixed(1) + '" stroke-dashoffset="' + ringOffset.toFixed(1) + '"></circle>' +
                '</svg>' +
                '<div class="qz-score-ring-text"><strong>' + summary.score + '<small>/' + summary.total + '</small></strong><span>' + pct + '%</span></div>' +
              '</div>' +
              '<div class="qz-result-summary">' +
                '<span class="qz-eyebrow">' + esc(opts.eyebrow) + ' · COMPLETE</span>' +
                '<h2>' + esc(verdict.title) + '</h2>' +
                '<p>' + esc(verdict.msg) + '</p>' +
                '<div class="qz-achip-row">' + highlightChips.join('') + '<span class="qz-achip">' + verdict.badge + '</span></div>' +
              '</div>' +
            '</div>' +
            duelHtml +
            '<div class="qz-result-metrics">' +
              '<div class="qz-metric"><strong>+' + summary.xpEarned + ' XP</strong><span>Experience earned</span></div>' +
              '<div class="qz-metric"><strong>🔥 ' + summary.bestCombo + '</strong><span>Best in-quiz streak</span></div>' +
              '<div class="qz-metric"><strong>🔥 ' + profile.streak + 'd</strong><span>Day streak' + (profile.streakFreezes > 0 ? ' · ❄️' + profile.streakFreezes : '') + '</span></div>' +
              '<div class="qz-metric"><strong>⏱ ' + formatSec(summary.durationSec) + '</strong><span>Time taken</span></div>' +
            '</div>' +
            (emojiGrid
              ? '<div class="qz-share-card-preview">' +
                  '<div class="qz-share-card-head"><span>SHAREABLE SCORECARD</span><span class="qz-muted">Spoiler-free</span></div>' +
                  '<div class="qz-tile-strip">' + visualTilesHtml + '</div>' +
                  '<pre class="qz-emoji-grid">' + esc('QZ · ' + opts.title + '\n' + summary.score + '/' + summary.total + ' (' + pct + '%) · 🔥 ' + profile.streak + 'd · +' + summary.xpEarned + ' XP\n' + emojiGrid) + '</pre>' +
                '</div>'
              : '') +
            (opts.extraResultHtml ? '<div id="qzExtraResultSlot">' + opts.extraResultHtml + '</div>' : '') +
            '<div class="qz-result-actions">' +
              (missedAnswers.length > 0
                ? '<button type="button" class="qz-btn gold" id="qzRetryMissed">⚡ Retry ' + missedAnswers.length + ' Missed Question' + (missedAnswers.length === 1 ? '' : 's') + '</button>'
                : '') +
              (missedAnswers.length > 0 && global.QZAI
                ? '<button type="button" class="qz-btn secondary" id="qzAiPlan">🧠 AI study plan for my mistakes</button>'
                : '') +
              '<button type="button" class="qz-btn primary" id="qzPlayAgain">↻ Play Again</button>' +
              '<button type="button" class="qz-btn secondary" id="qzShareScore">Share Score ↗</button>' +
              '<a class="qz-btn secondary" href="' + esc(opts.backHref) + '">' + esc(opts.backLabel) + '</a>' +
            '</div>' +
            '<div class="qz-ai-plan" id="qzAiPlanOut" hidden aria-live="polite"></div>' +
            '<p class="qz-share-notice" id="qzShareNotice" aria-live="polite"></p>' +
            '<div class="qz-review-section">' +
              '<div class="qz-review-head">' +
                '<h3>Answer Review</h3>' +
                '<div class="qz-filter-tabs" role="tablist" aria-label="Filter reviewed questions">' +
                  '<button type="button" class="qz-tab-btn active" data-filter="all">All (' + summary.answers.length + ')</button>' +
                  '<button type="button" class="qz-tab-btn" data-filter="missed">Missed (' + missedAnswers.length + ')</button>' +
                  '<button type="button" class="qz-tab-btn" data-filter="bookmarked">Saved (' + profile.bookmarks.length + ')</button>' +
                '</div>' +
              '</div>' +
              '<div class="qz-review-list" id="qzReviewList"></div>' +
            '</div>' +
          '</div>' +
        '</div>';

      function renderReviewItems() {
        const listEl = container.querySelector('#qzReviewList');
        if (!listEl) return;
        let items = summary.answers;
        if (reviewFilter === 'missed') items = missedAnswers;
        else if (reviewFilter === 'bookmarked') {
          const bmIds = new Set(QZ.getProfile().bookmarks.map(function (b) { return b.id; }));
          items = summary.answers.filter(function (a) { return bmIds.has(a.questionObj.id); });
        }
        if (!items.length) {
          listEl.innerHTML = '<div class="qz-muted-box">' +
            (reviewFilter === 'missed' ? '🎉 Zero missed questions! You swept every single item.' : 'No bookmarked questions in this run yet.') +
            '</div>';
          return;
        }
        listEl.innerHTML = items.map(function (a, idx) {
          const correctText = a.options[a.correctIndex] || '';
          const yourText = a.timedOut ? 'No answer (time ran out)' : (a.options[a.chosenIndex] || '—');
          const bm = QZ.isBookmarked(a.questionObj.id);
          const realIdx = summary.answers.indexOf(a);
          return (
            '<article class="qz-review-item ' + (a.isCorrect ? 'ok' : 'miss') + '">' +
              '<div class="qz-review-item-top">' +
                '<span class="qz-review-badge">' + (a.isCorrect ? '✓ Correct' : (a.timedOut ? '⏱ Timed out' : '✗ Missed')) + '</span>' +
                '<button type="button" class="qz-icon-btn sm' + (bm ? ' active' : '') + '" data-bm-idx="' + realIdx + '" aria-label="Toggle bookmark">' + (bm ? '★' : '☆') + '</button>' +
              '</div>' +
              '<h4>' + (idx + 1) + '. ' + esc(a.question) + '</h4>' +
              (!a.isCorrect ? '<p class="qz-rev-yours">Your answer: <span>' + esc(yourText) + '</span></p>' : '') +
              '<p class="qz-rev-correct">Correct answer: <strong>' + esc(correctText) + '</strong></p>' +
              (a.questionObj.why ? '<p class="qz-rev-why">' + esc(a.questionObj.why) + '</p>' : '') +
              (global.QZAI
                ? '<div class="qz-rev-ai">' +
                    '<button type="button" class="qz-btn secondary sm" data-ai-idx="' + realIdx + '" data-ai-step="0">✨ Explain simpler</button>' +
                    '<p class="qz-rev-ai-out" hidden aria-live="polite"></p>' +
                  '</div>'
                : '') +
              (a.questionObj.source && a.questionObj.source.url
                ? '<a class="qz-source-link sm" href="' + esc(a.questionObj.source.url) + '" target="_blank" rel="noopener noreferrer">📚 ' + esc(a.questionObj.source.label || 'Read source') + ' · ' + esc(a.questionObj.source.title || 'Full article') + ' ↗</a>'
                : '') +
            '</article>'
          );
        }).join('');

        listEl.querySelectorAll('[data-bm-idx]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const rec = summary.answers[Number(btn.getAttribute('data-bm-idx'))];
            const added = QZ.toggleBookmark(rec.questionObj);
            btn.textContent = added ? '★' : '☆';
            btn.classList.toggle('active', added);
            const bmTab = container.querySelector('[data-filter="bookmarked"]');
            if (bmTab) bmTab.textContent = 'Saved (' + QZ.getProfile().bookmarks.length + ')';
            QZ.toast(added ? 'Saved to bookmarks' : 'Removed from bookmarks');
          });
        });

        // Progressive enhancement: AI re-explains a reviewed answer on demand.
        const AI_STEPS = [
          { key: 'eli5', label: '✨ Explain simpler' },
          { key: 'exam', label: '🎓 Exam wording' },
          { key: 'deep', label: '🔬 Go deeper' }
        ];
        listEl.querySelectorAll('[data-ai-idx]').forEach(function (btn) {
          btn.addEventListener('click', async function () {
            if (!global.QZAI) return;
            const rec = summary.answers[Number(btn.getAttribute('data-ai-idx'))];
            if (!rec) return;
            const out = btn.parentElement.querySelector('.qz-rev-ai-out');
            const step = Number(btn.getAttribute('data-ai-step')) || 0;
            const level = AI_STEPS[step % AI_STEPS.length];
            const previousLabel = btn.textContent;
            btn.disabled = true;
            btn.textContent = 'Thinking…';
            if (out) {
              out.hidden = false;
              out.textContent = 'Asking the QZ tutor…';
            }
            const result = await global.QZAI.explain({
              question: rec.question,
              options: rec.options,
              correctIndex: rec.correctIndex,
              why: rec.questionObj.why,
              level: level.key
            });
            btn.disabled = false;
            if (!result.ok) {
              btn.textContent = previousLabel;
              if (out) { out.textContent = ''; out.hidden = true; }
              QZ.toast(result.error.message, 'warn');
              return;
            }
            if (out) {
              out.hidden = false;
              out.textContent = result.explanation;
            }
            const next = AI_STEPS[(step + 1) % AI_STEPS.length];
            btn.textContent = next.label;
            btn.setAttribute('data-ai-step', String(step + 1));
          });
        });
      }

      renderReviewItems();

      container.querySelectorAll('.qz-tab-btn').forEach(function (tab) {
        tab.addEventListener('click', function () {
          reviewFilter = tab.getAttribute('data-filter');
          container.querySelectorAll('.qz-tab-btn').forEach(function (t) { t.classList.toggle('active', t === tab); });
          renderReviewItems();
        });
      });

      // One extra AI call, only if the learner asks: a study plan for the misses.
      const aiPlanBtn = container.querySelector('#qzAiPlan');
      if (aiPlanBtn && global.QZAI) {
        aiPlanBtn.addEventListener('click', async function () {
          const out = container.querySelector('#qzAiPlanOut');
          const label = aiPlanBtn.textContent;
          aiPlanBtn.disabled = true;
          aiPlanBtn.textContent = 'Reading your answers…';
          const misses = missedAnswers.slice(0, 5).map(function (a) {
            return {
              question: a.question,
              correct: a.options[a.correctIndex] || '',
              chosen: a.timedOut ? '' : (a.options[a.chosenIndex] || ''),
              why: a.questionObj.why || ''
            };
          });
          const result = await global.QZAI.review({
            misses: misses,
            score: summary.score,
            total: summary.total
          });
          aiPlanBtn.disabled = false;
          aiPlanBtn.textContent = result.ok ? '🔄 Refresh study plan' : label;
          if (!result.ok) {
            if (out) { out.hidden = false; out.textContent = result.error.message; }
            return;
          }
          if (!out) return;
          const focus = (result.focus || []).map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('');
          out.innerHTML =
            '<div class="qz-ai-plan-head">' +
              '<span>🧠 Study plan</span>' +
              '<span class="qz-muted">' + (result.demo ? 'Demo' : esc('AI · ' + (result.providerLabel || result.provider || 'free model'))) + '</span>' +
            '</div>' +
            '<p>' + esc(result.summary) + '</p>' +
            (focus ? '<ul>' + focus + '</ul>' : '');
          out.hidden = false;
        });
      }

      const retryMissedBtn = container.querySelector('#qzRetryMissed');
      if (retryMissedBtn) {
        retryMissedBtn.addEventListener('click', function () {
          const missedQs = QZ.shuffle(missedAnswers.map(function (a) { return a.questionObj; })).map(shuffleQuestionOptions);
          mount(container, Object.assign({}, opts, {
            title: opts.title + ' (Missed Only)',
            eyebrow: 'REDEMPTION DRILL · ' + missedQs.length + ' QUESTION' + (missedQs.length === 1 ? '' : 'S'),
            questions: missedQs,
            shuffleOptions: false,
            timerPerQ: 0,
            totalTimerSec: 0,
            duelTarget: null,
            onRestart: function () {
              if (typeof opts.onRestart === 'function') opts.onRestart();
              else mount(container, opts);
            }
          }));
          global.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      container.querySelector('#qzPlayAgain').addEventListener('click', function () {
        QZ.sound.play('click');
        if (typeof opts.onRestart === 'function') {
          opts.onRestart();
        } else {
          mount(container, opts);
        }
        global.scrollTo({ top: 0, behavior: 'smooth' });
      });

      const resBack = container.querySelector('#qzResultBack');
      if (resBack && typeof opts.onQuit === 'function') {
        resBack.addEventListener('click', function (e) {
          e.preventDefault();
          QZ.sound.play('click');
          opts.onQuit();
        });
      }

      container.querySelector('#qzShareScore').addEventListener('click', function () {
        const hubBase = QZ.getShareBaseUrl().replace(/[^/]*$/, 'index.html');
        const myName = QZ.getPlayerName() || 'A friend';
        let shareUrl = hubBase;
        if (typeof QZ.encodeDuelPayload === 'function') {
          const duelPayload = QZ.encodeDuelPayload({
            title: opts.title,
            mode: opts.mode,
            score: summary.score,
            total: summary.total,
            name: myName
          });
          shareUrl = hubBase + '?c=' + encodeURIComponent(duelPayload);
        } else if (opts.mode === 'daily') {
          shareUrl = hubBase + '?challenge=1&target=' + summary.score + '&total=' + summary.total + '&from=' + encodeURIComponent(myName);
        }
        const text =
          'QZ ' + opts.title + '\n' +
          'Score: ' + summary.score + '/' + summary.total + ' (' + pct + '%) · 🔥 ' + profile.streak + 'd streak\n' +
          emojiGrid + '\n' +
          'Think fast. Prove it. ' + (summary.score === summary.total ? 'Can you match it?' : 'Can you beat me?');
        QZ.shareContent({
          title: 'QZ — ' + opts.title,
          text: text,
          url: shareUrl,
          successMessage: 'Scorecard copied! Send it to a friend to challenge them.'
        }, container.querySelector('#qzShareNotice'));
      });
    }

    function onKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (!finished) {
        if (!answered) {
          const k = e.key.toLowerCase();
          if (k === 'f' && opts.enableLifelines) { e.preventDefault(); useFiftyFifty(); return; }
          if (k === 'h' && opts.enableLifelines) { e.preventDefault(); useHint(); return; }
          if (k === 't' && opts.enableLifelines && opts.timerPerQ > 0) { e.preventDefault(); useExtraTime(); return; }
          if (k >= '1' && k <= '4') {
            const idx = Number(k) - 1;
            if (idx < questions[index].a.length) { e.preventDefault(); chooseOption(idx); }
            return;
          }
          if (k >= 'a' && k <= 'd') {
            const idx = k.charCodeAt(0) - 97;
            if (idx < questions[index].a.length) { e.preventDefault(); chooseOption(idx); }
            return;
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goNext();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);
    quizStartTs = Date.now();
    if (opts.totalTimerSec > 0) startGlobalTimer();
    renderPlay();
  }

  global.QZEngine = {
    mount: mount,
    stopActive: stopActive,
    shuffleQuestionOptions: shuffleQuestionOptions
  };
})(window);

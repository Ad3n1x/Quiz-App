/* QZ Custom Quiz Studio — Visual quiz builder, instant shareable links, tokens & My Quizzes library. */
(function (global) {
  'use strict';

  const QZ = global.QZ;
  const QZData = global.QZData;
  const esc = QZ.escapeHtml;
  const DRAFT_KEY = 'qz-studio-draft-v2';
  const LETTERS = ['A', 'B', 'C', 'D'];

  function blankQuestion() {
    return { question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' };
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) return parsed;
      }
    } catch (e) {}
    return {
      title: '',
      description: '',
      timerPerQ: 25,
      passingScore: 60,
      shuffleQuestions: false,
      shuffleOptions: false,
      oneTime: false,
      deadline: '',
      questions: [blankQuestion(), blankQuestion()]
    };
  }

  function saveDraft(state) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch (e) {}
  }

  // Non-blocking optional Firebase sync (never breaks creation if offline!)
  async function trySyncFirebaseToken(quizPayload) {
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
        setTimeout(function () { reject(new Error('timeout')); }, 3500);
      });
      const syncTask = (async function () {
        const [appMod, fsMod] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js')
        ]);
        const app = appMod.initializeApp(cfg, 'qz-studio-' + Date.now());
        const db = fsMod.getFirestore(app);
        await fsMod.addDoc(fsMod.collection(db, 'quizzes'), quizPayload);
        return true;
      })();
      return await Promise.race([syncTask, timeout]);
    } catch (e) {
      return false;
    }
  }

  function mount(mainEl) {
    if (!mainEl) return;
    QZ.renderHeader(document.getElementById('qzHeader'), {
      backHref: './index.html',
      backLabel: 'Quiz Hub',
      brandSub: '/ QUIZ STUDIO'
    });

    let state = loadDraft();
    let createdResult = null;

    function render() {
      const completeCount = state.questions.filter(function (q) {
        return q.question.trim() && q.options.every(function (o) { return o.trim(); });
      }).length;
      const progressPct = Math.round((completeCount / Math.max(1, state.questions.length)) * 100);

      const templatesHtml =
        '<button type="button" class="qz-btn secondary sm wide" data-load-tpl="fresh-mix" style="justify-content:flex-start">🌐 Fresh Web Mix (5 Live Qs)</button>' +
        '<button type="button" class="qz-btn secondary sm wide" data-load-tpl="history" style="justify-content:flex-start">📜 Today in History (Live Wikipedia)</button>' +
        '<button type="button" class="qz-btn secondary sm wide" data-load-tpl="space" style="justify-content:flex-start">🚀 NASA Space &amp; Astronomy</button>' +
        '<button type="button" class="qz-btn secondary sm wide" data-load-tpl="countries" style="justify-content:flex-start">🌍 250 World Countries</button>' +
        '<button type="button" class="qz-btn secondary sm wide" data-load-tpl="books" style="justify-content:flex-start">📚 Open Library Books</button>';

      const questionsHtml = state.questions.map(function (q, idx) {
        const optsHtml = q.options.map(function (opt, oi) {
          const isCorrect = q.correctIndex === oi;
          return (
            '<div class="qz-studio-opt' + (isCorrect ? ' is-correct' : '') + '">' +
              '<button type="button" class="qz-opt-pick" data-set-correct="' + idx + ':' + oi + '" aria-label="Mark option ' + LETTERS[oi] + ' as correct" title="Click to mark as correct answer">' +
                (isCorrect ? '✓ ' + LETTERS[oi] : LETTERS[oi]) +
              '</button>' +
              '<input type="text" maxlength="200" data-q-opt="' + idx + ':' + oi + '" value="' + esc(opt) + '" placeholder="Option ' + LETTERS[oi] + (isCorrect ? ' (Correct answer)' : '') + '">' +
            '</div>'
          );
        }).join('');

        return (
          '<section class="qz-q-builder-card" data-q-card="' + idx + '">' +
            '<div class="qz-q-builder-head">' +
              '<div style="display:flex;align-items:center;gap:8px">' +
                '<span class="qz-chip accent">Q' + (idx + 1) + '</span>' +
                '<strong style="font-size:.95rem">' + (q.question.trim() ? esc(q.question.slice(0, 58)) + (q.question.length > 58 ? '…' : '') : 'New question') + '</strong>' +
              '</div>' +
              '<div class="qz-q-builder-tools">' +
                '<button type="button" class="qz-icon-btn sm qz-ai-q-btn" data-ai-q="' + idx + '" title="Explain this answer with AI" aria-label="Explain this answer with AI">✨</button>' +
                '<button type="button" class="qz-icon-btn sm" data-move-up="' + idx + '" ' + (idx === 0 ? 'disabled' : '') + ' title="Move up" aria-label="Move question up">↑</button>' +
                '<button type="button" class="qz-icon-btn sm" data-move-down="' + idx + '" ' + (idx === state.questions.length - 1 ? 'disabled' : '') + ' title="Move down" aria-label="Move question down">↓</button>' +
                '<button type="button" class="qz-icon-btn sm" data-dup-q="' + idx + '" title="Duplicate" aria-label="Duplicate question">⧉</button>' +
                '<button type="button" class="qz-btn danger sm" data-del-q="' + idx + '" ' + (state.questions.length <= 1 ? 'disabled' : '') + '>Remove</button>' +
              '</div>' +
            '</div>' +
            '<div class="qz-field">' +
              '<label>Question prompt *</label>' +
              '<input type="text" maxlength="400" data-q-text="' + idx + '" value="' + esc(q.question) + '" placeholder="e.g. Which planet is closest to the Sun?">' +
            '</div>' +
            '<div class="qz-field-label">Answer choices — click A / B / C / D to mark the correct answer *</div>' +
            '<div class="qz-studio-opts">' + optsHtml + '</div>' +
            '<div class="qz-field" style="margin-bottom:0">' +
              '<label>Answer explanation (optional)</label>' +
              '<input type="text" maxlength="300" data-q-exp="' + idx + '" value="' + esc(q.explanation || '') + '" placeholder="Shown to players right after they answer — helps everyone learn!">' +
            '</div>' +
          '</section>'
        );
      }).join('');

      const myQuizzes = QZ.getMyQuizzes();
      const myQuizzesHtml = myQuizzes.length
        ? myQuizzes.map(function (m) {
            const link = m.encoded ? QZ.makeShareableQuizUrl(m.encoded) : ('./anscustom.html?token=' + encodeURIComponent(m.token));
            return (
              '<div class="qz-hist-row" style="flex-direction:column;align-items:stretch;gap:8px">' +
                '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center">' +
                  '<strong>' + esc(m.title) + '</strong>' +
                  '<span class="qz-chip">' + (m.questions ? m.questions.length : 0) + ' Qs</span>' +
                '</div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                  '<button type="button" class="qz-btn secondary sm" data-copy-my-link="' + esc(link) + '">Copy Link</button>' +
                  '<button type="button" class="qz-btn secondary sm" data-copy-my-token="' + esc(m.token) + '">' + esc(m.token) + '</button>' +
                  '<a class="qz-btn primary sm" href="' + esc(link) + '">Play</a>' +
                  '<button type="button" class="qz-link-btn" data-del-my="' + esc(m.token) + '" style="color:var(--err-line)">Delete</button>' +
                '</div>' +
              '</div>'
            );
          }).join('')
        : '<p class="qz-muted-note">Your created quizzes will appear here for easy sharing and replay.</p>';

      const resultHtml = createdResult
        ? '<div class="qz-ticket-card" style="margin-bottom:20px" id="qzCreatedCard">' +
            '<div class="qz-progress-card-head" style="align-items:flex-start;gap:12px;margin-bottom:12px">' +
              '<div>' +
                '<span class="qz-eyebrow" style="color:var(--ok-line)">✓ QUIZ PUBLISHED</span>' +
                '<h2 style="margin:4px 0 6px;font-size:1.4rem;color:var(--ok-text)">' + esc(createdResult.title) + ' is ready to share!</h2>' +
                '<p style="margin:0;font-size:.88rem;color:var(--ok-text)">' + createdResult.questions.length + ' questions ready · Works instantly on any device via direct link, or with access token <strong>' + esc(createdResult.token) + '</strong>.</p>' +
              '</div>' +
            '</div>' +
            '<div class="qz-field" style="margin:14px 0 10px">' +
              '<label style="color:var(--ok-text)">Direct Shareable Play Link (no token typing needed!)</label>' +
              '<input class="qz-input" id="qzShareLinkInput" readonly value="' + esc(createdResult.shareUrl) + '">' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="qz-btn primary sm" id="qzCopyShareLink">📋 Copy Play Link</button>' +
              '<button type="button" class="qz-btn secondary sm" id="qzShareNative">↗ Share / WhatsApp</button>' +
              '<button type="button" class="qz-btn secondary sm" id="qzCopyToken">🔑 Copy Token (' + esc(createdResult.token) + ')</button>' +
              '<a class="qz-btn gold sm" href="' + esc(createdResult.shareUrl) + '">▶ Play My Quiz Now</a>' +
            '</div>' +
            '<p class="qz-muted-note" id="qzCloudSyncNote" style="margin-top:10px;color:var(--ok-text);font-size:.8rem">Saved on this device &amp; embedded in your shareable link' + (createdResult.cloudSynced ? ' · Synced to cloud token ✓' : ' · Syncing cloud token…') + '</p>' +
          '</div>'
        : '';

      mainEl.innerHTML =
        '<section style="margin-bottom:22px">' +
          '<span class="qz-eyebrow"><span class="qz-dot"></span> BUILD · SHARE · CHALLENGE</span>' +
          '<h1 style="margin:8px 0 8px;font-size:clamp(2rem,4.5vw,3.2rem);letter-spacing:-.055em">Create your own quiz.</h1>' +
          '<p class="qz-muted" style="margin:0;max-width:640px">Write questions, tap the correct answer letter, and share a direct link or access code. No account needed — it works instantly on any phone or laptop.</p>' +
        '</section>' +
        resultHtml +
        '<form id="qzStudioForm" novalidate>' +
          '<div class="qz-studio-layout">' +
            '<div class="qz-card qz-panel-pad">' +
              '<div class="qz-field">' +
                '<label for="stTitle">Quiz title *</label>' +
                '<input id="stTitle" class="qz-input" maxlength="100" value="' + esc(state.title) + '" placeholder="e.g. Biology Revision — Cell Structure">' +
              '</div>' +
              '<div class="qz-field">' +
                '<label for="stDesc">Short description (optional)</label>' +
                '<input id="stDesc" class="qz-input" maxlength="200" value="' + esc(state.description) + '" placeholder="e.g. 5 quick questions for Friday study group">' +
              '</div>' +
              '<div class="qz-studio-meta-grid">' +
                '<div class="qz-field">' +
                  '<label for="stTimer">Timer per question</label>' +
                  '<select id="stTimer" class="qz-select">' +
                    '<option value="0"' + (Number(state.timerPerQ) === 0 ? ' selected' : '') + '>Untimed (Relaxed)</option>' +
                    '<option value="15"' + (Number(state.timerPerQ) === 15 ? ' selected' : '') + '>15 seconds (Fast)</option>' +
                    '<option value="25"' + (Number(state.timerPerQ) === 25 ? ' selected' : '') + '>25 seconds (Standard)</option>' +
                    '<option value="45"' + (Number(state.timerPerQ) === 45 ? ' selected' : '') + '>45 seconds (Thinky)</option>' +
                    '<option value="60"' + (Number(state.timerPerQ) === 60 ? ' selected' : '') + '>60 seconds (Exam style)</option>' +
                  '</select>' +
                '</div>' +
                '<div class="qz-field">' +
                  '<label for="stPass">Passing score goal</label>' +
                  '<select id="stPass" class="qz-select">' +
                    '<option value="0"' + (Number(state.passingScore) === 0 ? ' selected' : '') + '>No target (just play)</option>' +
                    '<option value="50"' + (Number(state.passingScore) === 50 ? ' selected' : '') + '>50% pass mark</option>' +
                    '<option value="60"' + (Number(state.passingScore) === 60 ? ' selected' : '') + '>60% pass mark</option>' +
                    '<option value="70"' + (Number(state.passingScore) === 70 ? ' selected' : '') + '>70% pass mark</option>' +
                    '<option value="80"' + (Number(state.passingScore) === 80 ? ' selected' : '') + '>80% mastery mark</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;gap:16px;flex-wrap:wrap;margin:4px 0 20px;font-size:.86rem">' +
                '<label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer"><input type="checkbox" id="stShuffleQ" ' + (state.shuffleQuestions ? 'checked' : '') + '> Shuffle questions</label>' +
                '<label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer"><input type="checkbox" id="stShuffleO" ' + (state.shuffleOptions ? 'checked' : '') + '> Shuffle answer choices</label>' +
                '<label style="display:inline-flex;align-items:center;gap:7px;cursor:pointer"><input type="checkbox" id="stOneTime" ' + (state.oneTime ? 'checked' : '') + '> One attempt per device</label>' +
              '</div>' +
              '<div class="qz-sec-head" style="margin-bottom:12px">' +
                '<div><h2 style="font-size:1.15rem">Questions (' + state.questions.length + ')</h2><p style="font-size:.82rem">Click the A / B / C / D button to pick the correct choice.</p></div>' +
                '<button type="button" class="qz-btn secondary sm" id="stAddQ">＋ Add Question</button>' +
              '</div>' +
              '<div id="stQuestionsList">' + questionsHtml + '</div>' +
              '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">' +
                '<button type="button" class="qz-btn secondary" id="stAddQBottom">＋ Add Another Question</button>' +
                '<button type="submit" class="qz-btn primary" id="stPublishBtn" style="flex:1;min-width:min(100%,200px)">Publish &amp; Get Shareable Link →</button>' +
              '</div>' +
              '<div id="stStatus" role="status" aria-live="polite" style="margin-top:12px;font-size:.88rem"></div>' +
            '</div>' +
            '<aside style="display:grid;gap:16px">' +
              '<div class="qz-card qz-panel-pad">' +
                '<span class="qz-eyebrow">LIVE READINESS</span>' +
                '<div style="font-size:2rem;font-weight:950;letter-spacing:-.05em;margin:6px 0 4px">' + completeCount + ' / ' + state.questions.length + ' <small style="font-size:.9rem;color:var(--muted);font-weight:600">ready</small></div>' +
                '<div class="qz-bar-track lg"><span style="width:' + progressPct + '%"></span></div>' +
                '<p class="qz-muted-note" style="margin-top:10px;font-size:.8rem">Draft auto-saves on this device as you type.</p>' +
              '</div>' +
              '<div class="qz-card qz-panel-pad qz-ai-card" id="qzAiCard">' +
                '<span class="qz-eyebrow"><span class="qz-dot"></span> ✨ AI QUIZ GENERATOR</span>' +
                '<h3 style="margin:6px 0 8px;font-size:1.08rem">Describe it. Get a quiz.</h3>' +
                '<p class="qz-muted" style="margin:0 0 12px;font-size:.84rem">Give the AI a topic — it writes four-choice questions with explanations and hints, then you edit anything you like before publishing.</p>' +
                '<div class="qz-ai-form">' +
                  '<label class="qz-field" style="margin:0">' +
                    '<span>Topic</span>' +
                    '<input id="stAiTopic" class="qz-input" maxlength="200" placeholder="e.g. Photosynthesis for SS2 biology">' +
                  '</label>' +
                  '<div class="qz-ai-controls">' +
                    '<label class="qz-field" style="margin:0"><span>Questions</span><select id="stAiCount" class="qz-select">' +
                      '<option value="5" selected>5</option>' +
                      '<option value="8">8</option>' +
                      '<option value="10">10</option>' +
                      '<option value="15">15</option>' +
                    '</select></label>' +
                    '<label class="qz-field" style="margin:0"><span>Difficulty</span><select id="stAiDiff" class="qz-select">' +
                      '<option value="easy">Easy</option>' +
                      '<option value="standard" selected>Standard</option>' +
                      '<option value="hard">Hard</option>' +
                      '<option value="mixed">Mixed</option>' +
                    '</select></label>' +
                  '</div>' +
                  '<label class="qz-field" style="margin:0"><span>Language</span><select id="stAiLang" class="qz-select">' +
                    '<option value="en" selected>English</option>' +
                    '<option value="en-NG-exam">English · Nigerian exam style</option>' +
                    '<option value="fr">French</option>' +
                    '<option value="yo">Yorùbá</option>' +
                    '<option value="ha">Hausa</option>' +
                    '<option value="ig">Igbo</option>' +
                    '<option value="pcm">Nigerian Pidgin</option>' +
                  '</select></label>' +
                  '<input id="stAiAudience" class="qz-input" maxlength="80" placeholder="Level or syllabus (optional) — e.g. JAMB, SS3, beginner">' +
                  '<button type="button" class="qz-btn primary sm wide" id="stAiGenBtn">✨ Generate quiz with AI</button>' +
                  '<div class="qz-ai-ideas" aria-label="Topic ideas">' +
                    '<button type="button" class="qz-web-topic-btn" data-ai-idea="Nigerian history 1960–1999">🇳🇬 Nigerian history</button>' +
                    '<button type="button" class="qz-web-topic-btn" data-ai-idea="Photosynthesis and plant transport">🌱 Photosynthesis</button>' +
                    '<button type="button" class="qz-web-topic-btn" data-ai-idea="Newtonian mechanics — forces and motion">⚙️ Forces &amp; motion</button>' +
                    '<button type="button" class="qz-web-topic-btn" data-ai-idea="Python programming basics for beginners">💻 Python basics</button>' +
                  '</div>' +
                  '<div id="stAiMode" class="qz-ai-mode">Checking AI availability…</div>' +
                  '<div id="stAiStatus" class="qz-ai-status" role="status" aria-live="polite"></div>' +
                '</div>' +
              '</div>' +
              '<div class="qz-card qz-panel-pad" style="border-color:var(--accent)">' +
                '<span class="qz-eyebrow"><span class="qz-dot"></span> LIVE INTERNET IMPORT</span>' +
                '<h3 style="margin:6px 0 8px;font-size:1.08rem">🌐 Pull Questions From the Web</h3>' +
                '<p class="qz-muted" style="margin:0 0 12px;font-size:.84rem">Type any topic on Earth to auto-generate verified questions from Wikipedia, NASA, REST Countries &amp; Open Library.</p>' +
                '<div style="display:grid;gap:8px">' +
                  '<input id="stWebTopic" class="qz-input" placeholder="e.g. Black Holes, Nigeria, AI, World Capitals...">' +
                  '<button type="button" class="qz-btn primary sm wide" id="stWebImportBtn">🌐 Generate &amp; Add 5 Web Questions</button>' +
                  '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
                    '<button type="button" class="qz-web-topic-btn" style="font-size:.74rem;padding:5px 9px" data-st-web="countries">🌍 250 Countries</button>' +
                    '<button type="button" class="qz-web-topic-btn" style="font-size:.74rem;padding:5px 9px" data-st-web="space">🚀 NASA Space</button>' +
                    '<button type="button" class="qz-web-topic-btn" style="font-size:.74rem;padding:5px 9px" data-st-web="history">📜 On This Day</button>' +
                    '<button type="button" class="qz-web-topic-btn" style="font-size:.74rem;padding:5px 9px" data-st-web="books">📚 Books</button>' +
                  '</div>' +
                  '<div id="stWebStatus" class="qz-muted-note" style="font-size:.8rem"></div>' +
                '</div>' +
              '</div>' +
              '<div class="qz-card qz-panel-pad">' +
                '<h3 style="margin:0 0 8px;font-size:1rem">⚡ 1-Click Fresh Internet Starters</h3>' +
                '<p class="qz-muted" style="margin:0 0 10px;font-size:.82rem">Load brand-new verified questions straight from the web — zero canned defaults.</p>' +
                '<div style="display:grid;gap:8px">' + templatesHtml + '</div>' +
                '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
                  '<button type="button" class="qz-btn secondary sm" id="stExportJson">⬇ Export JSON</button>' +
                  '<button type="button" class="qz-btn secondary sm" id="stImportJson">⬆ Import JSON</button>' +
                  '<button type="button" class="qz-link-btn" id="stClearDraft" style="color:var(--err-line)">Clear</button>' +
                '</div>' +
                '<input type="file" id="stImportFile" accept=".json,application/json" class="hidden">' +
              '</div>' +
              '<div class="qz-card qz-panel-pad">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
                  '<h3 style="margin:0;font-size:1rem">My Quizzes (' + myQuizzes.length + ')</h3>' +
                  '<a class="qz-link-btn" href="./anscustom.html">Enter token →</a>' +
                '</div>' +
                '<div style="display:grid;gap:10px">' + myQuizzesHtml + '</div>' +
              '</div>' +
            '</aside>' +
          '</div>' +
        '</form>';

      bindEvents();
    }

    function syncInputsToState() {
      const t = mainEl.querySelector('#stTitle');
      if (t) state.title = t.value;
      const d = mainEl.querySelector('#stDesc');
      if (d) state.description = d.value;
      const tm = mainEl.querySelector('#stTimer');
      if (tm) state.timerPerQ = Number(tm.value);
      const ps = mainEl.querySelector('#stPass');
      if (ps) state.passingScore = Number(ps.value);
      const sq = mainEl.querySelector('#stShuffleQ');
      if (sq) state.shuffleQuestions = sq.checked;
      const so = mainEl.querySelector('#stShuffleO');
      if (so) state.shuffleOptions = so.checked;
      const ot = mainEl.querySelector('#stOneTime');
      if (ot) state.oneTime = ot.checked;
      saveDraft(state);
    }

    function bindEvents() {
      // Result actions
      if (createdResult) {
        const copyLink = mainEl.querySelector('#qzCopyShareLink');
        if (copyLink) copyLink.addEventListener('click', function () {
          QZ.copyText(createdResult.shareUrl, 'Play link copied! Send it to friends.');
        });
        const copyTok = mainEl.querySelector('#qzCopyToken');
        if (copyTok) copyTok.addEventListener('click', function () {
          QZ.copyText(createdResult.token, 'Access token copied: ' + createdResult.token);
        });
        const shareBtn = mainEl.querySelector('#qzShareNative');
        if (shareBtn) shareBtn.addEventListener('click', function () {
          QZ.shareContent({
            title: createdResult.title + ' — QZ Custom Quiz',
            text: 'Take my QZ quiz "' + createdResult.title + '" (' + createdResult.questions.length + ' questions)! Access token: ' + createdResult.token,
            url: createdResult.shareUrl,
            successMessage: 'Quiz invite copied! Paste it into WhatsApp or your group chat.'
          });
        });
      }

      // Basic fields
      ['stTitle', 'stDesc', 'stTimer', 'stPass', 'stShuffleQ', 'stShuffleO', 'stOneTime'].forEach(function (id) {
        const el = mainEl.querySelector('#' + id);
        if (!el) return;
        el.addEventListener('input', syncInputsToState);
        el.addEventListener('change', syncInputsToState);
      });

      // Add question
      function addQ() {
        syncInputsToState();
        state.questions.push(blankQuestion());
        saveDraft(state);
        render();
        const cards = mainEl.querySelectorAll('.qz-q-builder-card');
        const last = cards[cards.length - 1];
        if (last) {
          last.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const inp = last.querySelector('[data-q-text]');
          if (inp) inp.focus({ preventScroll: true });
        }
      }
      mainEl.querySelector('#stAddQ').addEventListener('click', addQ);
      mainEl.querySelector('#stAddQBottom').addEventListener('click', addQ);

      // Per-question inputs & controls
      mainEl.querySelectorAll('[data-q-text]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          const idx = Number(inp.getAttribute('data-q-text'));
          state.questions[idx].question = inp.value;
          saveDraft(state);
        });
      });
      mainEl.querySelectorAll('[data-q-opt]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          const parts = inp.getAttribute('data-q-opt').split(':').map(Number);
          state.questions[parts[0]].options[parts[1]] = inp.value;
          saveDraft(state);
        });
      });
      mainEl.querySelectorAll('[data-q-exp]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          const idx = Number(inp.getAttribute('data-q-exp'));
          state.questions[idx].explanation = inp.value;
          saveDraft(state);
        });
      });
      mainEl.querySelectorAll('[data-set-correct]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncInputsToState();
          const parts = btn.getAttribute('data-set-correct').split(':').map(Number);
          state.questions[parts[0]].correctIndex = parts[1];
          saveDraft(state);
          QZ.sound.play('click');
          render();
        });
      });
      mainEl.querySelectorAll('[data-move-up]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncInputsToState();
          const i = Number(btn.getAttribute('data-move-up'));
          if (i > 0) {
            const tmp = state.questions[i - 1];
            state.questions[i - 1] = state.questions[i];
            state.questions[i] = tmp;
            saveDraft(state);
            render();
          }
        });
      });
      mainEl.querySelectorAll('[data-move-down]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncInputsToState();
          const i = Number(btn.getAttribute('data-move-down'));
          if (i < state.questions.length - 1) {
            const tmp = state.questions[i + 1];
            state.questions[i + 1] = state.questions[i];
            state.questions[i] = tmp;
            saveDraft(state);
            render();
          }
        });
      });
      mainEl.querySelectorAll('[data-dup-q]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncInputsToState();
          const i = Number(btn.getAttribute('data-dup-q'));
          state.questions.splice(i + 1, 0, JSON.parse(JSON.stringify(state.questions[i])));
          saveDraft(state);
          render();
        });
      });
      mainEl.querySelectorAll('[data-del-q]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncInputsToState();
          const i = Number(btn.getAttribute('data-del-q'));
          if (state.questions.length > 1) {
            state.questions.splice(i, 1);
            saveDraft(state);
            render();
          }
        });
      });

      /* ---------------- AI Quiz Generator (progressive enhancement) ---------------- */
      // The AI is optional by design: if the endpoint is missing or unconfigured,
      // every other Studio feature keeps working exactly as before.
      const QZAI = global.QZAI;
      const AI_LANG_TOAST = 'AI is not available on this deployment yet. The free web importer below still works.';

      function setAiStatus(text, kind) {
        const el = mainEl.querySelector('#stAiStatus');
        if (!el) return;
        el.textContent = text || '';
        el.className = 'qz-ai-status' + (kind ? ' is-' + kind : '');
      }

      async function refreshAiMode() {
        const el = mainEl.querySelector('#stAiMode');
        if (!el) return;
        if (!QZAI) {
          el.textContent = 'AI client not loaded on this page — the web importer below still works.';
          return;
        }
        const status = await QZAI.status();
        if (!mainEl.contains(el)) return; // re-rendered meanwhile
        if (status && status.mode === 'demo') {
          el.textContent = '🎬 Demo mode · sample questions until a free AI key is added.';
          el.className = 'qz-ai-mode is-demo';
        } else if (status && status.configured) {
          const free = status.free !== false ? 'Free' : 'Paid';
          const fallbacks = Number(status.fallbackCount) || 0;
          const others = Array.isArray(status.providers)
            ? status.providers.slice(1, 3).map(function (p) { return p.label || p.name; })
            : [];
          el.textContent = '✓ ' + free + ' AI · ' + String(status.providerLabel || status.provider || 'provider') + ' · ' +
            String(status.model || '') + (fallbacks > 0 ? ' (+' + fallbacks + ' fallback' + (fallbacks === 1 ? '' : 's') + ')' : '') +
            (others.length ? ' · rescue: ' + others.join(', ') : '');
          el.className = 'qz-ai-mode is-live';
        } else {
          // Tell the operator exactly what to fix instead of a generic "unavailable".
          const reason = status && status.reason;
          let message;
          if (reason === 'no_endpoint') {
            message = 'No AI endpoint on this deployment — the api/quiz-ai function is not live yet. The free web importer below still works.';
          } else if (reason === 'not_configured') {
            message = 'AI endpoint is live but no key reached it — add GEMINI_API_KEY (or another free key) in your host settings, then redeploy.';
          } else if (reason === 'unreachable') {
            message = 'Could not reach the AI endpoint — check your connection. The free web importer below still works.';
          } else {
            message = 'AI is unavailable here — the free web importer below still works.';
          }
          el.textContent = message;
          el.className = 'qz-ai-mode is-offline';
        }
      }

      async function generateWithAI(topicHint) {
        if (!QZAI) {
          QZ.toast(AI_LANG_TOAST, 'warn');
          return;
        }
        syncInputsToState();
        const topicInput = mainEl.querySelector('#stAiTopic');
        const topic = String(topicHint || (topicInput && topicInput.value) || '').trim();
        if (!topic) {
          QZ.toast('Type a topic first — e.g. “Cell biology”.', 'warn');
          if (topicInput) topicInput.focus();
          return;
        }
        if (topicInput) topicInput.value = topic;

        const btn = mainEl.querySelector('#stAiGenBtn');
        const countEl = mainEl.querySelector('#stAiCount');
        const diffEl = mainEl.querySelector('#stAiDiff');
        const langEl = mainEl.querySelector('#stAiLang');
        const audienceEl = mainEl.querySelector('#stAiAudience');

        const label = btn ? btn.textContent : '';
        if (btn) { btn.disabled = true; btn.textContent = '✨ Writing your questions…'; }
        const startedAt = Date.now();
        setAiStatus('✨ Asking the QZ quiz architect… 0s', 'busy');
        const ticker = setInterval(function () {
          const secs = Math.round((Date.now() - startedAt) / 1000);
          setAiStatus('✨ Asking the QZ quiz architect… ' + secs + 's', 'busy');
        }, 500);

        const result = await QZAI.generate({
          topic: topic,
          count: Number(countEl && countEl.value) || 5,
          difficulty: (diffEl && diffEl.value) || 'standard',
          language: (langEl && langEl.value) || 'en',
          audience: ((audienceEl && audienceEl.value) || '').trim(),
          avoid: QZAI.avoidFrom(state.questions)
        });

        clearInterval(ticker);
        if (btn) { btn.disabled = false; btn.textContent = label; }

        if (!result.ok) {
          setAiStatus(result.error.message, 'error');
          QZ.toast(result.error.message, 'warn');
          if (result.error.hint) console.warn('[QZ AI]', result.error.hint);
          return;
        }

        const incoming = (result.questions || []).map(function (q) {
          return {
            question: q.q,
            options: q.a.slice(0, 4),
            correctIndex: q.correct,
            explanation: q.why || ''
          };
        });
        if (!incoming.length) {
          setAiStatus('The AI returned no usable questions. Try a more specific topic.', 'error');
          return;
        }

        // Drop the empty starter rows, keep everything the user already wrote.
        const kept = state.questions.filter(function (q) {
          return q.question.trim() || q.options.some(function (o) { return o.trim(); });
        });
        state.questions = kept.concat(incoming);
        if (!state.title.trim()) {
          state.title = (result.title || (topic + ' Quiz')).replace(/^\[DEMO\]\s*/, '').slice(0, 100);
        }
        saveDraft(state);
        render();

        const droppedCount = (result.dropped || []).length;
        const notes = [];
        if (result.demo) notes.push('demo questions — add a free provider key for real generation');
        if (droppedCount) notes.push(droppedCount + ' AI question(s) failed QZ checks and were dropped');
        setAiStatus('✅ Added ' + incoming.length + ' AI question' + (incoming.length === 1 ? '' : 's') + (notes.length ? ' (' + notes.join('; ') + ')' : '') + '. Edit anything below.', 'success');
        QZ.toast('✨ Added ' + incoming.length + ' AI-generated question' + (incoming.length === 1 ? '' : 's') + '!', 'success');
        QZ.sound.play('finish');

        const firstCard = mainEl.querySelector('.qz-q-builder-card');
        if (firstCard && typeof firstCard.scrollIntoView === 'function') {
          firstCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      const aiGenBtn = mainEl.querySelector('#stAiGenBtn');
      if (aiGenBtn) aiGenBtn.addEventListener('click', function () { generateWithAI(); });
      const aiTopic = mainEl.querySelector('#stAiTopic');
      if (aiTopic) aiTopic.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') { event.preventDefault(); generateWithAI(); }
      });
      mainEl.querySelectorAll('[data-ai-idea]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          generateWithAI(chip.getAttribute('data-ai-idea'));
        });
      });

      // ✨ per-question explanation writer — cycles ELI5 → exam wording → deeper
      mainEl.querySelectorAll('[data-ai-q]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          if (!QZAI) { QZ.toast(AI_LANG_TOAST, 'warn'); return; }
          syncInputsToState();
          const idx = Number(btn.getAttribute('data-ai-q'));
          const question = state.questions[idx];
          if (!question || !question.question.trim()) {
            QZ.toast('Write the question prompt first.', 'warn');
            return;
          }
          if (question.options.some(function (o) { return !o.trim(); })) {
            QZ.toast('Fill in all four answer choices first.', 'warn');
            return;
          }
          const steps = [
            { key: 'eli5', label: '✨ Explain simpler' },
            { key: 'exam', label: '🎓 Exam wording' },
            { key: 'deep', label: '🔬 Go deeper' }
          ];
          const step = (Number(btn.getAttribute('data-ai-step')) || 0) % steps.length;
          const previous = btn.textContent;
          btn.disabled = true;
          btn.textContent = '…';
          const result = await QZAI.explain({
            question: question.question,
            options: question.options,
            correctIndex: question.correctIndex,
            why: question.explanation,
            level: steps[step].key
          });
          btn.disabled = false;
          if (!result.ok) {
            btn.textContent = previous;
            QZ.toast(result.error.message, 'warn');
            return;
          }
          question.explanation = String(result.explanation || '').slice(0, 300);
          saveDraft(state);
          const input = mainEl.querySelector('[data-q-exp="' + idx + '"]');
          if (input) {
            input.value = question.explanation;
            input.classList.add('qz-ai-flash');
            setTimeout(function () { input.classList.remove('qz-ai-flash'); }, 1400);
          }
          btn.textContent = steps[(step + 1) % steps.length].label;
          btn.setAttribute('data-ai-step', String(step + 1));
          QZ.toast(result.demo ? '⚠ Demo explanation added' : '✨ Explanation rewritten — edit it freely', 'success');
        });
      });

      // 1-Click Live Internet Starters (Zero default template question banks!)
      mainEl.querySelectorAll('[data-load-tpl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const key = btn.getAttribute('data-load-tpl');
          const titleMap = {
            'fresh-mix': 'Fresh Internet Discovery Quiz',
            'history': 'Today in History · Live Quiz',
            'space': 'NASA Space & Astronomy Quiz',
            'countries': 'World Countries, Capitals & Flags',
            'books': 'Open Library Books & Authors'
          };
          state.title = titleMap[key] || 'Fresh Internet Quiz';
          importFromWeb(key === 'fresh-mix' ? '' : key);
        });
      });

      // Live Internet Question Importer in Studio
      async function importFromWeb(modeOrTopic) {
        syncInputsToState();
        const statusEl = mainEl.querySelector('#stWebStatus');
        const QZInternet = global.QZInternet;
        if (!QZInternet) return;
        if (statusEl) statusEl.textContent = '🌐 Fetching fresh verified questions live from the internet…';
        let generated = [];
        let suggestedTitle = state.title;
        try {
          const m = String(modeOrTopic || '').toLowerCase();
          if (m === 'countries') {
            const list = await QZInternet.fetchAllCountries().catch(function () { return QZInternet.CORE_COUNTRIES; });
            generated = QZInternet.generateCountriesQuiz(list, 5);
            suggestedTitle = suggestedTitle || 'World Countries, Capitals & Flags';
          } else if (m === 'space') {
            const res = await QZInternet.generateFreshInternetQuiz({ subject: 'physics', topic: 'NASA space astronomy universe', count: 5, avoidSeen: true });
            generated = res.quizQuestions || [];
            suggestedTitle = suggestedTitle || 'NASA Space & Astronomy Quiz';
          } else if (m === 'history') {
            const otd = await QZInternet.getOnThisDayBundle(new Date());
            generated = QZInternet.generateOnThisDayQuestions(otd, 5);
            if (!generated.length) {
              const res = await QZInternet.generateFreshInternetQuiz({ subject: 'general', topic: 'world history historical event', count: 5, avoidSeen: true });
              generated = res.quizQuestions || [];
            }
            suggestedTitle = suggestedTitle || ('Today in History · ' + otd.dayLabel);
          } else if (m === 'books') {
            const books = await QZInternet.searchOpenLibrary('world literature classic', 12).catch(function () { return QZInternet.CORE_BOOKS; });
            generated = QZInternet.generateBooksQuiz(books.length >= 4 ? books : QZInternet.CORE_BOOKS, 5);
            suggestedTitle = suggestedTitle || 'Famous Books & Literature Quiz';
          } else if (!m) {
            const res = await QZInternet.generateFreshInternetQuiz({ subject: 'daily', count: 5, avoidSeen: true });
            generated = res.quizQuestions || [];
            suggestedTitle = suggestedTitle || 'Fresh Internet Discovery Quiz';
          } else {
            const res = await QZInternet.generateFreshInternetQuiz({ subject: 'general', topic: modeOrTopic, count: 5, avoidSeen: true });
            generated = res.quizQuestions || [];
            suggestedTitle = suggestedTitle || (modeOrTopic + ' Web Quiz');
          }
        } catch (e) {
          generated = [];
        }
        if (!generated.length) {
          if (statusEl) statusEl.textContent = 'Couldn’t reach the internet right now — check your connection and try again.';
          return;
        }
        // Replace blank starter questions first, then append
        const nonBlank = state.questions.filter(function (q) { return q.question.trim() || q.options.some(function (o) { return o.trim(); }); });
        const added = generated.map(function (gq) {
          return {
            question: gq.q,
            options: gq.a.slice(0, 4),
            correctIndex: gq.correct,
            explanation: (gq.why || '') + (gq.source && gq.source.url ? (' [Source: ' + gq.source.url + ']') : '')
          };
        });
        state.questions = nonBlank.concat(added);
        if (!state.title.trim()) state.title = suggestedTitle;
        saveDraft(state);
        QZ.toast('🌐 Added ' + added.length + ' fresh questions from the internet!', 'success');
        render();
      }
      mainEl.querySelector('#stWebImportBtn').addEventListener('click', function () {
        const inp = mainEl.querySelector('#stWebTopic');
        const topic = (inp && inp.value.trim()) || 'Science & World Knowledge';
        importFromWeb(topic);
      });
      mainEl.querySelectorAll('[data-st-web]').forEach(function (btn) {
        btn.addEventListener('click', function () { importFromWeb(btn.getAttribute('data-st-web')); });
      });

      // Export / Import / Clear
      mainEl.querySelector('#stExportJson').addEventListener('click', function () {
        syncInputsToState();
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = (state.title || 'qz-custom-quiz').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.json';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 500);
      });

      const importFile = mainEl.querySelector('#stImportFile');
      mainEl.querySelector('#stImportJson').addEventListener('click', function () { importFile.click(); });
      importFile.addEventListener('change', function () {
        const file = importFile.files && importFile.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            if (!Array.isArray(parsed.questions) || !parsed.questions.length) throw new Error('Invalid format');
            state = {
              title: String(parsed.title || ''),
              description: String(parsed.description || ''),
              timerPerQ: Number(parsed.timerPerQ) || 0,
              passingScore: Number(parsed.passingScore) || 0,
              shuffleQuestions: !!parsed.shuffleQuestions,
              shuffleOptions: !!parsed.shuffleOptions,
              oneTime: !!parsed.oneTime,
              deadline: '',
              questions: parsed.questions.map(function (q) {
                const opts = Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ['', '', '', ''];
                while (opts.length < 4) opts.push('');
                return {
                  question: String(q.question || ''),
                  options: opts,
                  correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)),
                  explanation: String(q.explanation || q.why || '')
                };
              })
            };
            saveDraft(state);
            QZ.toast('Imported ' + state.questions.length + ' questions!', 'success');
            render();
          } catch (e) {
            QZ.toast('Could not import JSON — check the file structure.', 'warn');
          }
        };
        reader.readAsText(file);
      });

      mainEl.querySelector('#stClearDraft').addEventListener('click', function () {
        state = { title: '', description: '', timerPerQ: 25, passingScore: 60, shuffleQuestions: false, shuffleOptions: false, oneTime: false, deadline: '', questions: [blankQuestion()] };
        createdResult = null;
        saveDraft(state);
        render();
      });

      // My Quizzes library actions
      mainEl.querySelectorAll('[data-copy-my-link]').forEach(function (b) {
        b.addEventListener('click', function () { QZ.copyText(b.getAttribute('data-copy-my-link'), 'Quiz link copied!'); });
      });
      mainEl.querySelectorAll('[data-copy-my-token]').forEach(function (b) {
        b.addEventListener('click', function () { QZ.copyText(b.getAttribute('data-copy-my-token'), 'Token copied!'); });
      });
      mainEl.querySelectorAll('[data-del-my]').forEach(function (b) {
        b.addEventListener('click', function () {
          QZ.deleteMyQuiz(b.getAttribute('data-del-my'));
          QZ.toast('Removed from My Quizzes');
          render();
        });
      });

      // Submit & Publish
      mainEl.querySelector('#qzStudioForm').addEventListener('submit', async function (e) {
        e.preventDefault();
        syncInputsToState();
        const statusEl = mainEl.querySelector('#stStatus');
        const showErr = function (msg) {
          statusEl.innerHTML = '<span style="color:var(--err-line);font-weight:700">⚠ ' + esc(msg) + '</span>';
        };

        const title = state.title.trim();
        if (!title) {
          showErr('Give your quiz a title first.');
          mainEl.querySelector('#stTitle').focus();
          return;
        }
        const cleanQuestions = [];
        for (let i = 0; i < state.questions.length; i++) {
          const q = state.questions[i];
          const prompt = q.question.trim();
          const opts = q.options.map(function (o) { return o.trim(); });
          if (!prompt) { showErr('Question ' + (i + 1) + ' needs a question prompt.'); return; }
          if (opts.some(function (o) { return !o; })) { showErr('Question ' + (i + 1) + ' needs all four answer choices filled in.'); return; }
          if (new Set(opts.map(function (o) { return o.toLowerCase(); })).size !== 4) {
            showErr('Question ' + (i + 1) + ' has duplicate options. Make all four choices distinct.');
            return;
          }
          cleanQuestions.push({
            question: prompt,
            options: opts,
            correctIndex: q.correctIndex,
            solution: opts[q.correctIndex],
            explanation: (q.explanation || '').trim()
          });
        }

        const quizPayload = {
          title: title,
          description: state.description.trim(),
          timerPerQ: Number(state.timerPerQ) || 0,
          passingScore: Number(state.passingScore) || 0,
          shuffleQuestions: !!state.shuffleQuestions,
          shuffleOptions: !!state.shuffleOptions,
          oneTime: !!state.oneTime,
          deadline: state.deadline || null,
          questions: cleanQuestions
        };

        const token = QZ.generateToken();
        const encoded = QZ.encodeQuizPayload(quizPayload);
        const shareUrl = QZ.makeShareableQuizUrl(encoded);

        createdResult = Object.assign({}, quizPayload, {
          token: token,
          encoded: encoded,
          shareUrl: shareUrl,
          cloudSynced: false
        });

        // Save locally right away (instant, zero failure!)
        QZ.saveMyQuiz({
          title: title,
          token: token,
          encoded: encoded,
          createdAt: Date.now(),
          questions: cleanQuestions
        });

        // Unlock quiz_builder badge
        const prof = QZ.getProfile();
        if (!prof.achievements.includes('quiz_builder')) {
          prof.achievements.push('quiz_builder');
          prof.xp += 75;
          QZ.saveProfile(prof);
          QZ.toast('🛠️ Badge unlocked: Quiz Architect (+75 XP)', 'success');
        } else {
          QZ.sound.play('finish');
        }

        statusEl.innerHTML = '';
        render();
        const card = mainEl.querySelector('#qzCreatedCard');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Best-effort background cloud sync for access-token lookup on other devices
        trySyncFirebaseToken({
          title: title,
          description: quizPayload.description,
          token: token,
          createdAt: new Date().toISOString(),
          deadline: quizPayload.deadline,
          oneTime: quizPayload.oneTime,
          shuffleQuestions: quizPayload.shuffleQuestions,
          shuffleOptions: quizPayload.shuffleOptions,
          timerPerQ: quizPayload.timerPerQ,
          passingScore: quizPayload.passingScore,
          questions: cleanQuestions
        }).then(function (synced) {
          createdResult.cloudSynced = synced;
          const note = mainEl.querySelector('#qzCloudSyncNote');
          if (note) {
            note.textContent = synced
              ? 'Saved on this device, embedded in your shareable link, AND synced online for token ' + token + ' ✓'
              : 'Saved on this device & embedded in your direct shareable link ✓ (Works anywhere without cloud!)';
          }
        });
      });

      // Ask the endpoint (once) whether AI is live, demo or absent.
      refreshAiMode();
    }

    render();
  }

  global.QZStudio = { mount: mount };
})(window);

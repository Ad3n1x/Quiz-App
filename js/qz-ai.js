/* QZ AI Client — talks to the QZ serverless AI endpoint. Never sees an API key. */
(function (global) {
  'use strict';

  var DEFAULT_ENDPOINT = '/api/quiz-ai';
  var TIMEOUT_MS = 60000;
  var statusCache = null;

  // GitHub Pages serves static files only: there is no /api there. Point those
  // hosts at the Vercel deployment that does run the function.
  var HOST_ENDPOINTS = {
    'ad3n1x.github.io': 'https://quiz-app-henna-omega.vercel.app/api/quiz-ai'
  };

  function hostEndpoint() {
    try {
      var host = String(global.location && global.location.hostname || '').toLowerCase();
      if (!host) return '';
      if (HOST_ENDPOINTS[host]) return HOST_ENDPOINTS[host];
      // Any project Pages site (user.github.io/repo): same mapping.
      if (/\.github\.io$/.test(host) && HOST_ENDPOINTS['ad3n1x.github.io']) {
        return HOST_ENDPOINTS['ad3n1x.github.io'];
      }
    } catch (e) { /* ignore */ }
    return '';
  }

  function endpoint() {
    // Explicit override wins, then the meta tag, then the host map, then same-origin.
    var custom = global.QZ_AI_ENDPOINT;
    if (typeof custom === 'string' && custom.trim()) return custom.trim();
    try {
      var meta = document.querySelector('meta[name="qz-ai-endpoint"]');
      if (meta && meta.content && meta.content.trim()) return meta.content.trim();
    } catch (e) { /* ignore */ }
    return hostEndpoint() || DEFAULT_ENDPOINT;
  }

  function friendlyError(payload, httpStatus) {
    var err = (payload && payload.error) || {};
    var code = err.code || (httpStatus === 404 ? 'unavailable' : 'request_failed');
    var messages = {
      unavailable: 'AI generation is not available on this deployment yet — no server endpoint responded. Use the free web importer below instead.',
      not_configured: 'AI generation needs a server-side API key on this deployment. Everything else on QZ keeps working — try the web importer below.',
      rate_limited: 'You have hit the hourly AI limit. Try again later, or use the web importer below.',
      daily_cap_reached: 'The AI has hit its daily budget for this deployment. It resets at midnight UTC — everything else on QZ still works.',
      missing_misses: 'Answer at least one question first, then ask for a study plan.',
      unsupported_media_type: 'The AI service rejected that request.',
      missing_topic: 'Type a topic first.',
      provider_error: 'The AI provider could not be reached. Check your connection and try again.',
      provider_rate_limited: 'Every free model is busy right now. Free pools are shared — wait a minute and retry.',
      model_unavailable: 'That free model is no longer available. Set QZ_AI_MODELS to current free models, or try again later.',
      origin_not_allowed: 'This site is not allowed to use the QZ AI endpoint.',
      bad_json: 'The AI returned an unreadable answer. Trying again usually fixes it.',
      no_valid_questions: 'The AI reply did not produce any question QZ could verify. Try a more specific topic.',
      network: 'Could not reach the QZ AI service. Check your connection.',
      timeout: 'The AI took too long to answer. Try a smaller quiz (5 questions) or retry.'
    };
    return {
      code: code,
      message: messages[code] || err.message || 'Something went wrong talking to the AI service.',
      hint: err.hint || ''
    };
  }

  async function request(payload) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timedOut = false;
    var timer = setTimeout(function () {
      timedOut = true;
      if (controller) controller.abort();
    }, TIMEOUT_MS);

    try {
      var res = await fetch(endpoint(), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      });
      var data = null;
      try { data = await res.json(); } catch (e) { data = null; }

      if (res.status === 404 || res.status === 405) {
        return { ok: false, error: friendlyError(null, 404) };
      }
      if (!res.ok || !data || data.ok === false) {
        return { ok: false, error: friendlyError(data, res.status) };
      }
      return Object.assign({ ok: true }, data);
    } catch (error) {
      if (timedOut || (error && error.name === 'AbortError')) {
        return { ok: false, error: { code: 'timeout', message: 'The AI took too long to answer. Try a smaller quiz (5 questions) or retry.' } };
      }
      return { ok: false, error: { code: 'network', message: 'Could not reach the QZ AI service. Check your connection and try again.' } };
    } finally {
      clearTimeout(timer);
    }
  }

  /** Capability probe, cached for the session. */
  function status(force) {
    if (statusCache && !force) return statusCache;
    statusCache = (async function () {
      if (typeof global.fetch !== 'function') {
        return { configured: false, mode: 'offline', error: 'This browser cannot call the AI service.' };
      }
      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, 8000);
      try {
        var res = await fetch(endpoint(), { method: 'GET', signal: controller ? controller.signal : undefined });

        var data = null;
        try { data = await res.json(); } catch (e) { data = null; }

        // Distinguish "no function deployed" from "function deployed, no key":
        // they need completely different fixes from whoever is setting this up.
        if (!res.ok) {
          var code = data && data.error && data.error.code;
          return {
            configured: false,
            mode: 'offline',
            httpStatus: res.status,
            reason: code || (res.status === 404 || res.status === 405 ? 'no_endpoint' : 'server_error'),
            error: data && data.error
          };
        }
        if (!data) return { configured: false, mode: 'offline', reason: 'bad_response' };
        data.fallbackCount = Array.isArray(data.models) ? Math.max(0, data.models.length - 1) : 0;
        if (!data.configured) data.reason = data.reason || 'not_configured';
        return data;
      } catch (e) {
        return { configured: false, mode: 'offline', reason: 'unreachable' };
      } finally {
        // Always release the probe timer, including on network failure.
        clearTimeout(timer);
      }
    })();
    return statusCache;
  }

  /**
   * Generate a quiz.
   * @returns {Promise<{ok:boolean, title?:string, questions?:Array, demo?:boolean, provider?:string, dropped?:Array, error?:object}>}
   */
  function generate(opts) {
    var o = opts || {};
    return request({
      action: 'generate',
      topic: String(o.topic || '').slice(0, 200),
      count: Number(o.count) || 5,
      difficulty: o.difficulty || 'standard',
      audience: String(o.audience || '').slice(0, 80),
      language: o.language || 'en',
      avoid: Array.isArray(o.avoid) ? o.avoid.slice(0, 25) : []
    });
  }

  /** Re-explain a question at a different level. */
  function explain(opts) {
    var o = opts || {};
    return request({
      action: 'explain',
      level: o.level || 'eli5',
      question: String(o.question || '').slice(0, 400),
      options: Array.isArray(o.options) ? o.options.slice(0, 4) : [],
      correctIndex: Number(o.correctIndex) || 0,
      why: String(o.why || '').slice(0, 400),
      language: o.language || 'en'
    });
  }

  /**
   * Build a study plan from the questions a learner just got wrong.
   * @param {{misses:Array<{question:string,correct:string,chosen:string,why:string}>, score:number, total:number, language?:string}} opts
   * @returns {Promise<{ok:boolean, summary?:string, focus?:string[], demo?:boolean, error?:object}>}
   */
  function review(opts) {
    var o = opts || {};
    var misses = Array.isArray(o.misses) ? o.misses.slice(0, 5).map(function (m) {
      m = m || {};
      return {
        question: String(m.question || '').slice(0, 400),
        correct: String(m.correct || '').slice(0, 160),
        chosen: String(m.chosen || '').slice(0, 160),
        why: String(m.why || '').slice(0, 400)
      };
    }) : [];
    return request({
      action: 'review',
      misses: misses,
      score: Number(o.score) || 0,
      total: Number(o.total) || misses.length,
      language: o.language || 'en'
    });
  }

  /** Existing question prompts, so the AI does not repeat what is already on screen. */
  function avoidFrom(questions) {
    if (!Array.isArray(questions)) return [];
    return questions
      .map(function (q) { return (q && (q.question || q.q)) || ''; })
      .filter(function (s) { return s && s.trim(); })
      .slice(0, 25);
  }

  global.QZAI = {
    generate: generate,
    explain: explain,
    review: review,
    status: status,
    avoidFrom: avoidFrom,
    endpoint: endpoint
  };
})(window);

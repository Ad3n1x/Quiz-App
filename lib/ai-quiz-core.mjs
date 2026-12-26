/**
 * QZ AI Quiz Core — provider-agnostic question generation + strict validation.
 *
 * Zero dependencies. Works on Vercel serverless, Render, Node 18+, and in tests.
 *
 * Design rules (do not break these):
 *  1. The model never decides option order. It returns the correct ANSWER TEXT and
 *     we compute the correct index ourselves — this kills the #1 LLM JSON bug.
 *  2. Everything the model returns is untrusted: it is normalised, de-duplicated
 *     and validated before a single question is handed to the QZ engine.
 *  3. If nothing valid comes back, we retry exactly once, then fail loudly.
 *  4. API keys stay server-side, always.
 */

export const MAX_COUNT = 15;
export const MIN_COUNT = 3;

export const DIFFICULTIES = ['easy', 'standard', 'hard', 'mixed'];

export const LANGUAGES = {
  en: 'English',
  'en-NG-exam': 'English (Nigerian exam style — WAEC / JAMB / NECO phrasing)',
  fr: 'French',
  yo: 'Yorùbá',
  ha: 'Hausa',
  ig: 'Igbo',
  pcm: 'Nigerian Pidgin'
};

export const PROMPT_MAX = 400;
export const OPTION_MAX = 200;
export const WHY_MAX = 420;
export const HINT_MAX = 200;

/* ------------------------------------------------------------------ *
 * Small text helpers
 * ------------------------------------------------------------------ */

export function cleanText(value, max) {
  const out = String(value == null ? '' : value)
    // strip control chars (but keep normal spaces) and zero-width junk
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029]/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
  return max ? out.slice(0, max) : out;
}

/** Loose comparison key: case, punctuation, articles and spacing free. */
export function normKey(value) {
  return cleanText(value, 0)
    .toLowerCase()
    .replace(/^(a|an|the)\s+/, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strip anything that looks like a credential before an error reaches a client.
 * Provider errors love to echo the key back — never let that happen.
 */
export function redactSecrets(text, secrets = []) {
  let out = String(text == null ? '' : text);
  for (const secret of secrets) {
    if (secret && String(secret).length >= 6) out = out.split(String(secret)).join('[redacted]');
  }
  return out
    .replace(/\b(?:sk|rk|pk|gsk|or)-[A-Za-z0-9_-]{8,}/g, '[redacted]')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted]')
    .replace(/Bearer\s+[A-Za-z0-9._-]{8,}/gi, 'Bearer [redacted]');
}

/**
 * Find which option the model's answer text refers to.
 * Exact key match first, then containment in either direction.
 */
export function matchAnswerIndex(answer, options) {
  const target = normKey(answer);
  if (!target) return -1;
  const keys = options.map(normKey);
  const exact = keys.indexOf(target);
  if (exact !== -1) return exact;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (!k) continue;
    if (k === target) return i;
    if (target.length >= 4 && (k.includes(target) || target.includes(k))) return i;
  }
  return -1;
}

/* ------------------------------------------------------------------ *
 * Lenient JSON extraction — models love markdown fences and prose
 * ------------------------------------------------------------------ */

export function extractJson(raw) {
  let text = String(raw == null ? '' : raw).trim();
  if (!text) throw new Error('Empty model response');

  // Strip ```json ... ``` fences (also ``` with no language)
  const fenced = text.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
  if (fenced && fenced[1]) text = fenced[1].trim();

  // Slice the outermost object if the model chatted around it
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first !== -1 && last > first) text = text.slice(first, last + 1);

  const attempts = [text];
  if (/,\s*[}\]]/.test(text)) attempts.push(text.replace(/,\s*([}\]])/g, '$1'));

  let lastError = null;
  for (const candidate of attempts) {
    try {
      return JSON.parse(candidate);
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error('Could not parse JSON from model response: ' + (lastError && lastError.message));
}

/* ------------------------------------------------------------------ *
 * Question normalisation & validation
 * ------------------------------------------------------------------ */

const OPTION_KEYS = ['options', 'choices', 'answers', 'a'];
const PROMPT_KEYS = ['q', 'question', 'prompt', 'text'];
const ANSWER_KEYS = ['answer', 'correctAnswer', 'correct_answer', 'correct', 'solution', 'right'];
const INDEX_KEYS = ['correctIndex', 'correct_index', 'answerIndex', 'answer_index', 'correctOption', 'index'];
const WHY_KEYS = ['why', 'explanation', 'rationale', 'reason'];
const HINT_KEYS = ['hint', 'clue'];

function pick(obj, keys) {
  for (const key of keys) {
    if (obj && obj[key] != null && obj[key] !== '') return obj[key];
  }
  return undefined;
}

/** Simple, deterministic, and good enough to make a failing question useless. */
function signature(prompt) {
  return normKey(prompt).slice(0, 120);
}

/**
 * Normalise one raw model question into the QZ shape, or return { error }.
 * QZ shape: { q, a: [4], correct, why, hint }
 */
export function normaliseQuestion(raw) {
  if (!raw || typeof raw !== 'object') return { error: 'not-an-object' };

  const prompt = cleanText(pick(raw, PROMPT_KEYS), PROMPT_MAX);
  if (prompt.length < 8) return { error: 'prompt-too-short', prompt };

  const rawOptions = pick(raw, OPTION_KEYS);
  if (!Array.isArray(rawOptions)) return { error: 'missing-options', prompt };

  // Trim, drop empties, drop case-insensitive duplicates (keep first)
  const seen = new Set();
  const options = [];
  for (const option of rawOptions) {
    const text = cleanText(option, OPTION_MAX);
    if (!text) continue;
    const key = normKey(text);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    options.push(text);
  }
  if (options.length !== 4) {
    return { error: options.length < 4 ? 'too-few-options' : 'too-many-options', prompt };
  }

  // Prefer matching the answer TEXT; fall back to an explicit index, then 0.
  const answerText = pick(raw, ANSWER_KEYS);
  let correct = answerText != null ? matchAnswerIndex(answerText, options) : -1;
  if (correct === -1) {
    const rawIndex = Number(pick(raw, INDEX_KEYS));
    if (Number.isInteger(rawIndex) && rawIndex >= 0 && rawIndex < 4) correct = rawIndex;
  }
  if (correct === -1) return { error: 'answer-not-among-options', prompt };

  let why = cleanText(pick(raw, WHY_KEYS), WHY_MAX);
  if (!why) why = 'The correct answer is ' + options[correct] + '.';

  return {
    q: prompt,
    a: options,
    correct,
    why,
    hint: cleanText(pick(raw, HINT_KEYS), HINT_MAX)
  };
}

/**
 * Validate a parsed model payload into QZ questions.
 * Returns { title, questions, dropped }
 */
export function validateQuizPayload(payload, opts = {}) {
  const wanted = clampCount(opts.count);
  const root = payload && typeof payload === 'object' ? payload : {};
  const rawQuestions = Array.isArray(root.questions)
    ? root.questions
    : (Array.isArray(root.quiz) ? root.quiz : (Array.isArray(payload) ? payload : []));

  const questions = [];
  const dropped = [];
  const seen = new Set();

  for (const raw of rawQuestions) {
    const result = normaliseQuestion(raw);
    if (result.error) {
      dropped.push({ reason: result.error, prompt: result.prompt || '' });
      continue;
    }
    const sig = signature(result.q);
    if (seen.has(sig)) {
      dropped.push({ reason: 'duplicate-question', prompt: result.q });
      continue;
    }
    seen.add(sig);
    questions.push(result);
    if (questions.length >= wanted) break;
  }

  const title = cleanText(root.title || root.topic || '', 100);
  return { title, questions, dropped };
}

export function clampCount(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 5;
  return Math.max(MIN_COUNT, Math.min(MAX_COUNT, Math.round(n)));
}

export function normaliseDifficulty(value) {
  const key = String(value || '').toLowerCase();
  return DIFFICULTIES.includes(key) ? key : 'standard';
}

export function normaliseLanguage(value) {
  const raw = cleanText(value, 40);
  if (!raw) return { code: 'en', label: LANGUAGES.en };
  const direct = LANGUAGES[raw] || LANGUAGES[raw.toLowerCase()];
  if (direct) return { code: raw, label: direct };
  const byLabel = Object.keys(LANGUAGES).find(
    (code) => LANGUAGES[code].toLowerCase() === raw.toLowerCase()
  );
  if (byLabel) return { code: byLabel, label: LANGUAGES[byLabel] };
  return { code: 'en', label: LANGUAGES.en };
}

/* ------------------------------------------------------------------ *
 * Prompts
 * ------------------------------------------------------------------ */

export const QUIZ_SYSTEM_PROMPT = [
  'You are QZ Quiz Architect, a meticulous exam writer producing multiple-choice quiz questions.',
  '',
  'HARD RULES:',
  '1. Output ONE JSON object and nothing else. No markdown, no commentary, no code fences.',
  '2. Shape: {"title": string, "questions": [{"q": string, "options": [string, string, string, string], "answer": string, "why": string, "hint": string}]}',
  '3. Exactly four "options" per question, all distinct, all similar in length and style, all plausible to a non-expert.',
  '4. "answer" MUST be copied character-for-character from one of that question\'s "options". Never output an index.',
  '5. "why" explains WHY the answer is right in 1-2 sentences (max 300 characters), teaching the concept, not just restating it.',
  '6. "hint" nudges without revealing the answer (max 120 characters).',
  '7. Every fact must be true and verifiable. If you are not certain, choose a different question. Never invent dates, names, numbers, or quotes.',
  '8. No question may be answerable by eliminating obviously wrong options ("All of the above" / "None of the above" are banned).',
  '9. Never repeat a question already listed in the "avoid" array.',
  '10. Vary the position of the correct answer across questions. Do not favour the first option.'
].join('\n');

export function buildQuizUserPrompt(options = {}) {
  const topic = cleanText(options.topic, 200) || 'general knowledge';
  const count = clampCount(options.count);
  const difficulty = normaliseDifficulty(options.difficulty);
  const language = normaliseLanguage(options.language);
  const audience = cleanText(options.audience, 80);
  const avoid = Array.isArray(options.avoid) ? options.avoid.slice(0, 25).map((q) => cleanText(q, 120)) : [];

  const difficultyGuide = {
    easy: 'Easy: recall-level, suitable for a curious beginner or a younger student.',
    standard: 'Standard: solid secondary-school / general-knowledge level requiring understanding.',
    hard: 'Hard: competition / advanced level, requires precise knowledge and multi-step reasoning.',
    mixed: 'Mixed: roughly one third easy, one third standard, one third hard, in that order.'
  }[difficulty];

  const lines = [
    'Write ' + count + ' multiple-choice quiz questions.',
    'Topic: ' + topic,
    'Difficulty — ' + difficultyGuide,
    'Write every question, option, explanation and hint in: ' + language.label + '.',
    'Quiz title: short and specific (max 60 characters).'
  ];
  if (audience) lines.push('Audience / syllabus: ' + audience + '.');
  if (avoid.length) lines.push('avoid (do not repeat these): ' + JSON.stringify(avoid));
  lines.push('Return only the JSON object.');
  return lines.join('\n');
}

export const EXPLAIN_SYSTEM_PROMPT = [
  'You are QZ Tutor, a patient teacher who explains quiz answers.',
  'Output ONE valid JSON object and nothing else: {"explanation": string}.',
  'Rules: be factually accurate, never contradict the given correct answer, no markdown, no lists longer than one sentence, max 420 characters.',
  'Levels: "eli5" = explain to a curious 10-year-old with a concrete analogy; "exam" = crisp exam-board wording with the key term named; "deep" = the underlying mechanism plus one memorable detail.'
].join('\n');

export function buildExplainUserPrompt(input = {}) {
  const level = ['eli5', 'exam', 'deep'].includes(String(input.level)) ? String(input.level) : 'eli5';
  const prompt = cleanText(input.question, PROMPT_MAX);
  const options = Array.isArray(input.options) ? input.options.map((o) => cleanText(o, OPTION_MAX)) : [];
  const correct = cleanText(input.answer, OPTION_MAX) || cleanText(options[Number(input.correctIndex) || 0], OPTION_MAX);
  const language = normaliseLanguage(input.language);
  return [
    'Question: ' + prompt,
    'Options: ' + JSON.stringify(options),
    'Correct answer: ' + correct,
    'Existing short explanation (improve it, do not contradict it): ' + (cleanText(input.why, WHY_MAX) || '(none)'),
    'Explanation level: ' + level,
    'Language: ' + language.label,
    'Return {"explanation": "..."} and nothing else.'
  ].join('\n');
}

/* ------------------------------------------------------------------ *
 * Provider configuration
 * ------------------------------------------------------------------ */

function firstEnv(env, keys) {
  for (const key of keys) {
    const value = env[key];
    if (value && String(value).trim()) return String(value).trim();
  }
  return '';
}

export const PROVIDERS = {
  gemini: {
    keys: ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_GENERATIVE_AI_API_KEY'],
    defaultModel: 'gemini-2.5-flash'
  },
  openai: {
    keys: ['OPENAI_API_KEY'],
    defaultModel: 'gpt-4o-mini',
    baseUrl: 'https://api.openai.com/v1'
  },
  anthropic: {
    keys: ['ANTHROPIC_API_KEY'],
    defaultModel: 'claude-3-5-haiku-latest'
  },
  groq: {
    keys: ['GROQ_API_KEY'],
    defaultModel: 'llama-3.3-70b-versatile',
    baseUrl: 'https://api.groq.com/openai/v1'
  },
  openrouter: {
    keys: ['OPENROUTER_API_KEY'],
    defaultModel: 'google/gemini-2.0-flash-001',
    baseUrl: 'https://openrouter.ai/api/v1'
  },
  custom: {
    keys: ['QZ_AI_API_KEY', 'AI_API_KEY'],
    defaultModel: ''
  }
};

/** Decide which provider to use from env. Never returns a key. */
export function resolveProvider(env = {}) {
  const forced = cleanText(env.QZ_AI_PROVIDER, 40).toLowerCase();
  const order = forced && PROVIDERS[forced] ? [forced] : Object.keys(PROVIDERS);

  for (const name of order) {
    const config = PROVIDERS[name];
    const key = firstEnv(env, config.keys);
    if (!key) continue;
    if (name === 'custom' && !cleanText(env.QZ_AI_BASE_URL, 300)) continue;
    return {
      name,
      key,
      model: cleanText(env.QZ_AI_MODEL, 120) || config.defaultModel,
      baseUrl: cleanText(env.QZ_AI_BASE_URL, 300) || config.baseUrl || ''
    };
  }
  return null;
}

export function isMockMode(env = {}) {
  const flag = String(env.QZ_AI_MOCK || '').toLowerCase();
  return flag === '1' || flag === 'true' || flag === 'yes';
}

/* ------------------------------------------------------------------ *
 * Provider calls (all return plain text from the model)
 * ------------------------------------------------------------------ */

async function requestJson(url, init, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const text = await response.text();
    if (!response.ok) {
      let detail = text;
      try {
        const parsed = JSON.parse(text);
        detail = (parsed.error && (parsed.error.message || parsed.error)) || parsed.message || text;
      } catch (e) { /* keep raw text */ }
      const error = new Error('Provider HTTP ' + response.status + ': ' + String(detail).slice(0, 300));
      error.status = response.status;
      throw error;
    }
    return JSON.parse(text);
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(provider, systemPrompt, userPrompt, opts) {
  const model = provider.model || 'gemini-2.5-flash';
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
    encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(provider.key);
  const generationConfig = {
    temperature: opts.temperature == null ? 0.85 : opts.temperature,
    maxOutputTokens: opts.maxTokens || 2600,
    responseMimeType: 'application/json',
    topP: 0.95
  };
  // Gemini 2.5 models think by default; quiz JSON does not need it (and it eats the budget).
  if (/2\.5/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const data = await requestJson(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig
    })
  }, opts.timeoutMs || 45000);
  const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
  const text = parts.map((p) => p && p.text ? p.text : '').join('');
  if (!text) {
    const blocked = data.promptFeedback && data.promptFeedback.blockReason;
    throw new Error(blocked ? 'Provider blocked the request (' + blocked + ')' : 'Empty model response');
  }
  return text;
}

async function callOpenAICompatible(provider, systemPrompt, userPrompt, opts) {
  const base = (provider.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const body = {
    model: provider.model,
    temperature: opts.temperature == null ? 0.85 : opts.temperature,
    max_tokens: opts.maxTokens || 2600,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]
  };
  const headers = {
    'content-type': 'application/json',
    authorization: 'Bearer ' + provider.key
  };
  if (provider.name === 'openrouter') {
    headers['HTTP-Referer'] = 'https://github.com/Ad3n1x/Quiz-App';
    headers['X-Title'] = 'QZ AI Quiz Studio';
  }
  const send = (payload) => requestJson(base + '/chat/completions', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  }, opts.timeoutMs || 45000);

  let data;
  try {
    data = await send({ ...body, response_format: { type: 'json_object' } });
  } catch (error) {
    // Some providers/models reject response_format — retry once without it.
    if (error.status === 400 || /response_format|json_object|not supported/i.test(String(error.message))) {
      data = await send(body);
    } else {
      throw error;
    }
  }
  const choice = data.choices && data.choices[0];
  const text = (choice && choice.message && choice.message.content) || '';
  if (!text) throw new Error('Empty model response');
  return text;
}

async function callAnthropic(provider, systemPrompt, userPrompt, opts) {
  const version = process.env.ANTHROPIC_VERSION || '2023-06-01';
  const data = await requestJson('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': provider.key,
      'anthropic-version': version
    },
    body: JSON.stringify({
      model: provider.model,
      max_tokens: opts.maxTokens || 2600,
      temperature: opts.temperature == null ? 0.85 : opts.temperature,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })
  }, opts.timeoutMs || 45000);
  const blocks = Array.isArray(data.content) ? data.content : [];
  const text = blocks.filter((b) => b && b.type === 'text').map((b) => b.text).join('');
  if (!text) throw new Error('Empty model response');
  return text;
}

export async function callModel(provider, systemPrompt, userPrompt, opts = {}) {
  switch (provider.name) {
    case 'gemini':
      return callGemini(provider, systemPrompt, userPrompt, opts);
    case 'anthropic':
      return callAnthropic(provider, systemPrompt, userPrompt, opts);
    case 'openai':
    case 'groq':
    case 'openrouter':
    case 'custom':
      return callOpenAICompatible(provider, systemPrompt, userPrompt, opts);
    default:
      throw new Error('Unknown provider: ' + provider.name);
  }
}

/* ------------------------------------------------------------------ *
 * High level: generate a quiz
 * ------------------------------------------------------------------ */

export async function generateQuiz(input = {}, deps = {}) {
  const env = deps.env || process.env;
  const options = {
    topic: cleanText(input.topic, 200),
    count: clampCount(input.count),
    difficulty: normaliseDifficulty(input.difficulty),
    language: input.language || 'en',
    audience: cleanText(input.audience, 80),
    avoid: Array.isArray(input.avoid) ? input.avoid : []
  };

  if (!options.topic) {
    return { ok: false, status: 400, error: { code: 'missing_topic', message: 'Add a topic first — e.g. "Cell biology" or "Nigeria 1960–1999".' } };
  }

  if (isMockMode(env)) {
    const mock = buildMockQuiz(options);
    return { ok: true, demo: true, provider: 'demo', model: 'demo', title: mock.title, questions: mock.questions, dropped: [] };
  }

  const provider = deps.provider || resolveProvider(env);
  if (!provider) {
    return {
      ok: false,
      status: 503,
      error: {
        code: 'not_configured',
        message: 'AI generation is not configured on this deployment yet.',
        hint: 'Set one server-side key such as GEMINI_API_KEY (free tier), OPENAI_API_KEY, ANTHROPIC_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY, then redeploy. QZ keeps working without it.'
      }
    };
  }

  const systemPrompt = QUIZ_SYSTEM_PROMPT;
  const userPrompt = buildQuizUserPrompt(options);
  const call = deps.callModel || callModel;
  const dropped = [];

  for (let attempt = 0; attempt < 2; attempt++) {
    let raw;
    try {
      raw = await call(provider, systemPrompt, attempt === 0 ? userPrompt : userPrompt + '\nYour previous reply was not valid JSON. Return only the JSON object.', {
        temperature: attempt === 0 ? 0.85 : 0.4,
        maxTokens: 300 + options.count * 230,
        timeoutMs: 45000
      });
    } catch (error) {
      // Network/timeout on the first try is worth exactly one retry.
      if (attempt === 0 && /abort|timeout|fetch failed|ECONN|ETIMEDOUT|network/i.test(String(error.message))) continue;
      return {
        ok: false,
        status: 502,
        error: { code: 'provider_error', message: 'The AI provider could not be reached.', hint: redactSecrets(error.message, [provider.key]).slice(0, 300) }
      };
    }

    let parsed;
    try {
      parsed = extractJson(raw);
    } catch (error) {
      if (attempt === 0) continue;
      return {
        ok: false,
        status: 502,
        error: { code: 'bad_json', message: 'The AI returned something that was not valid JSON twice in a row.', hint: redactSecrets(error.message, [provider.key]).slice(0, 200) }
      };
    }

    const { title, questions, dropped: droppedHere } = validateQuizPayload(parsed, { count: options.count });
    dropped.push(...droppedHere);

    if (questions.length > 0) {
      return {
        ok: true,
        title: title || '',
        questions,
        dropped,
        provider: provider.name,
        model: provider.model,
        demo: false
      };
    }
    // Zero usable questions — retry once with the same instruction set.
  }

  return {
    ok: false,
    status: 502,
    error: {
      code: 'no_valid_questions',
      message: 'The AI replied, but none of its questions passed QZ validation (need 4 distinct options and an answer that matches them).',
      hint: 'Try a more specific topic, or a larger count so a few can be dropped.'
    }
  };
}

/* ------------------------------------------------------------------ *
 * High level: explain an answer differently
 * ------------------------------------------------------------------ */

export async function explainAnswer(input = {}, deps = {}) {
  const env = deps.env || process.env;
  const question = cleanText(input.question, PROMPT_MAX);
  if (!question) {
    return { ok: false, status: 400, error: { code: 'missing_question', message: 'No question supplied.' } };
  }
  const level = ['eli5', 'exam', 'deep'].includes(String(input.level)) ? String(input.level) : 'eli5';

  if (isMockMode(env)) {
    return {
      ok: true,
      demo: true,
      level,
      explanation: 'Demo mode: here is where a plain-language explanation of "' + question.slice(0, 70) + '" would appear. Add a provider key to get real AI explanations.'
    };
  }

  const provider = deps.provider || resolveProvider(env);
  if (!provider) {
    return {
      ok: false,
      status: 503,
      error: { code: 'not_configured', message: 'AI explanations are not configured on this deployment yet.', hint: 'Set a provider key server-side, then redeploy.' }
    };
  }

  const call = deps.callModel || callModel;
  let raw;
  try {
    raw = await call(provider, EXPLAIN_SYSTEM_PROMPT, buildExplainUserPrompt({ ...input, question, level }), {
      temperature: 0.5,
      maxTokens: 500,
      timeoutMs: 30000
    });
  } catch (error) {
    return { ok: false, status: 502, error: { code: 'provider_error', message: 'The AI provider could not be reached.', hint: redactSecrets(error.message, [provider.key]).slice(0, 300) } };
  }

  let explanation = '';
  try {
    const parsed = extractJson(raw);
    explanation = cleanText(parsed.explanation || parsed.answer || parsed.text, WHY_MAX);
  } catch (error) {
    explanation = cleanText(raw, WHY_MAX);
  }
  if (!explanation) {
    return { ok: false, status: 502, error: { code: 'empty_explanation', message: 'The AI returned an empty explanation. Try again.' } };
  }
  return { ok: true, level, explanation, provider: provider.name, model: provider.model, demo: false };
}

/* ------------------------------------------------------------------ *
 * Demo mode — real, verifiable trivia so the UI and shared links work
 * without any API key. Clearly flagged as demo everywhere.
 * ------------------------------------------------------------------ */

const DEMO_BANK = [
  { q: 'Which planet is closest to the Sun?', a: ['Mercury', 'Venus', 'Earth', 'Mars'], correct: 0, why: 'Mercury orbits at roughly 58 million km from the Sun — closer than any other planet.', hint: 'It is also the smallest planet.' },
  { q: 'What is the chemical symbol for potassium?', a: ['K', 'P', 'Po', 'Pt'], correct: 0, why: 'Potassium is K, from its Latin name kalium. P is phosphorus and Pt is platinum.', hint: 'It comes from a Latin name, not the English one.' },
  { q: 'Which African country has Abuja as its capital?', a: ['Nigeria', 'Ghana', 'Kenya', 'Cameroon'], correct: 0, why: 'Abuja replaced Lagos as Nigeria’s capital in 1991.', hint: 'The largest economy in Africa.' },
  { q: 'Who wrote "Things Fall Apart"?', a: ['Chinua Achebe', 'Wole Soyinka', 'Ngũgĩ wa Thiong’o', 'Chimamanda Ngozi Adichie'], correct: 0, why: 'Achebe published it in 1958; it is one of the most translated African novels.', hint: 'The author was born in Ogidi, Anambra.' },
  { q: 'What is the powerhouse of the cell?', a: ['Mitochondrion', 'Nucleus', 'Ribosome', 'Golgi apparatus'], correct: 0, why: 'Mitochondria produce ATP through aerobic respiration, powering cell reactions.', hint: 'It has its own DNA and a double membrane.' },
  { q: 'What does CPU stand for?', a: ['Central Processing Unit', 'Computer Power Unit', 'Control Program Utility', 'Central Program Unit'], correct: 0, why: 'The CPU executes instructions and coordinates the other parts of a computer.', hint: 'The "brain" of the computer.' },
  { q: 'Which gas do plants absorb during photosynthesis?', a: ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Methane'], correct: 0, why: 'Plants take in CO₂ and release oxygen, using light energy to build sugars.', hint: 'It is a greenhouse gas you exhale.' },
  { q: 'In which year did Nigeria gain independence?', a: ['1960', '1963', '1957', '1970'], correct: 0, why: 'Nigeria became independent on 1 October 1960 and a republic in 1963.', hint: 'Six years before it became a republic.' },
  { q: 'What is the value of 7 × 8?', a: ['56', '54', '48', '64'], correct: 0, why: 'Seven groups of eight make 56.', hint: 'It is between 50 and 60.' },
  { q: 'Which force keeps planets in orbit around the Sun?', a: ['Gravity', 'Magnetism', 'Friction', 'Tension'], correct: 0, why: 'Gravity provides the centripetal pull that curves planets into orbit.', hint: 'Newton’s apple.' },
  { q: 'What is the largest planet in the Solar System?', a: ['Jupiter', 'Saturn', 'Neptune', 'Earth'], correct: 0, why: 'Jupiter is more than twice as massive as all the other planets combined.', hint: 'Its Great Red Spot is a giant storm.' },
  { q: 'What is the boiling point of water at sea level?', a: ['100 °C', '90 °C', '110 °C', '80 °C'], correct: 0, why: 'At one atmosphere of pressure, water boils at 100 °C (212 °F).', hint: 'Two digits, starts with a one.' }
];

export function buildMockQuiz(options = {}) {
  const count = clampCount(options.count);
  const topic = cleanText(options.topic, 160) || 'General knowledge';
  // Nudge the demo towards the requested topic so the preview never looks random.
  const tokens = topic.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 3);
  const scored = DEMO_BANK.map((item, index) => {
    const haystack = (item.q + ' ' + item.a.join(' ') + ' ' + item.why + ' ' + item.hint).toLowerCase();
    const score = tokens.reduce((sum, token) => sum + (haystack.includes(token) ? 1 : 0), 0);
    return { item, index, score };
  }).sort((a, b) => (b.score - a.score) || (a.index - b.index));

  const questions = [];
  for (let i = 0; i < count; i++) {
    const { item } = scored[i % scored.length];
    // Rotate the correct position so the demo also exercises shuffling
    const shift = i % 4;
    const optionsRotated = item.a.slice(shift).concat(item.a.slice(0, shift));
    questions.push({
      q: item.q,
      a: optionsRotated,
      correct: optionsRotated.indexOf(item.a[item.correct]),
      why: item.why,
      hint: item.hint
    });
  }
  return {
    title: '[DEMO] ' + topic,
    questions
  };
}

/* ------------------------------------------------------------------ *
 * Best-effort in-memory rate limiting (per serverless instance)
 * ------------------------------------------------------------------ */

export function createRateLimiter({ windowMs = 60 * 60 * 1000, max = 20 } = {}) {
  const hits = new Map();
  return {
    check(key) {
      const now = Date.now();
      const id = String(key || 'anonymous');
      const list = (hits.get(id) || []).filter((t) => now - t < windowMs);
      if (list.length >= max) {
        const retryAfterMs = windowMs - (now - list[0]);
        hits.set(id, list);
        return { allowed: false, retryAfterSec: Math.max(1, Math.ceil(retryAfterMs / 1000)), remaining: 0 };
      }
      list.push(now);
      hits.set(id, list);
      // Opportunistic pruning so the map cannot grow forever
      if (hits.size > 2000) {
        for (const [k, v] of hits) {
          if (!v.length || now - v[v.length - 1] > windowMs) hits.delete(k);
        }
      }
      return { allowed: true, remaining: Math.max(0, max - list.length), retryAfterSec: 0 };
    },
    reset() { hits.clear(); }
  };
}

export function clientIp(req) {
  const header = (name) => {
    const value = req && req.headers ? req.headers[name] : '';
    return Array.isArray(value) ? value[0] : value || '';
  };
  const forwarded = header('x-forwarded-for');
  if (forwarded) return String(forwarded).split(',')[0].trim();
  return header('x-real-ip') || header('cf-connecting-ip') || 'unknown';
}

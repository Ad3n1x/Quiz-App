/* QZ Subject Catalog — Static default question banks have been completely removed! Every quiz pulls fresh questions directly from the live internet. */
(function (global) {
  'use strict';

  const SUBJECTS = {
    math: {
      key: 'math',
      name: 'Mathematics',
      shortName: 'Math',
      icon: '➗',
      tagline: 'Fresh number facts, geometry, algebra & problem-solving pulled live from the web.',
      color: '#8bc8f4',
      accentSoft: 'rgba(139, 200, 244, 0.14)',
      hubUrl: './math.html',
      quizUrls: { easy: './mathquiz.html', medium: './mathnorm.html', hard: './mathhard.html' },
      difficulties: { easy: [], medium: [], hard: [] }
    },
    physics: {
      key: 'physics',
      name: 'Physics',
      shortName: 'Physics',
      icon: '⚡',
      tagline: 'Motion, energy, space, NASA discoveries & laws of the universe pulled live from the web.',
      color: '#a4f2d6',
      accentSoft: 'rgba(164, 242, 214, 0.14)',
      hubUrl: './phyquiz.html',
      quizUrls: { easy: './phyeasy.html', medium: './phynorm.html', hard: './phyhard.html' },
      difficulties: { easy: [], medium: [], hard: [] }
    },
    chemistry: {
      key: 'chemistry',
      name: 'Chemistry',
      shortName: 'Chemistry',
      icon: '🧪',
      tagline: 'Elements, molecules, reactions & periodic table facts pulled live from the web.',
      color: '#e7c98b',
      accentSoft: 'rgba(231, 201, 139, 0.14)',
      hubUrl: './chemquiz.html',
      quizUrls: { easy: './chemeasy.html', medium: './chemnorm.html', hard: './chemhard.html' },
      difficulties: { easy: [], medium: [], hard: [] }
    },
    general: {
      key: 'general',
      name: 'General Knowledge',
      shortName: 'General',
      icon: '🌍',
      tagline: '250+ world countries, Today in History, culture, geography & fresh live trivia.',
      color: '#c4b5fd',
      accentSoft: 'rgba(196, 181, 253, 0.14)',
      hubUrl: './general.html',
      quizUrls: { easy: './general.html?diff=easy', medium: './general.html?diff=medium', hard: './general.html?diff=hard' },
      difficulties: { easy: [], medium: [], hard: [] }
    },
    biology: {
      key: 'biology',
      name: 'Biology',
      shortName: 'Biology',
      icon: '🧬',
      tagline: 'Genetics, human anatomy, wildlife & ecosystems pulled live from the web.',
      color: '#6ee7b7',
      accentSoft: 'rgba(110, 231, 183, 0.14)',
      hubUrl: './biology.html',
      quizUrls: { easy: './biology.html?diff=easy', medium: './biology.html?diff=medium', hard: './biology.html?diff=hard' },
      difficulties: { easy: [], medium: [], hard: [] }
    },
    tech: {
      key: 'tech',
      name: 'Tech & Logic',
      shortName: 'Tech & Logic',
      icon: '💻',
      tagline: 'Computing, AI, inventions, web history & digital breakthroughs pulled live from the web.',
      color: '#93c5fd',
      accentSoft: 'rgba(147, 197, 253, 0.14)',
      hubUrl: './tech.html',
      quizUrls: { easy: './tech.html?diff=easy', medium: './tech.html?diff=medium', hard: './tech.html?diff=hard' },
      difficulties: { easy: [], medium: [], hard: [] }
    }
  };

  // Empty by design: default question banks removed so every quiz comes fresh from the internet.
  const DAILY_BANK = [];
  const STUDIO_TEMPLATES = [];

  global.QZData = {
    SUBJECTS: SUBJECTS,
    DAILY_BANK: DAILY_BANK,
    STUDIO_TEMPLATES: STUDIO_TEMPLATES,
    getAllQuestions: function () { return []; },
    getBlitzPool: function () { return []; },
    getSubjectQuestions: function () { return []; },
    getDailyQuestionsForDate: function () { return []; }
  };
})(window);

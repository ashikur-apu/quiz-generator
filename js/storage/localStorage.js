/**
 * BrainyQ Persistent Storage Utility
 * Uses localStorage & sessionStorage to persist app states.
 */

const KEYS = {
  THEME: 'brainyq_theme',
  API_KEY: 'brainyq_api_key',
  QUIZ_CONFIG: 'brainyq_quiz_config',
  QUIZ_QUESTIONS: 'brainyq_quiz_questions',
  QUIZ_ATTEMPT: 'brainyq_quiz_attempt',
  QUIZ_RESULT: 'brainyq_quiz_result'
};

export const Storage = {
  // Theme Management
  getTheme() {
    return localStorage.getItem(KEYS.THEME) || 'light';
  },
  setTheme(theme) {
    localStorage.setItem(KEYS.THEME, theme);
  },

  // API Key Management (stored in localStorage for convenience, keeping it client-side)
  getApiKey() {
    return localStorage.getItem(KEYS.API_KEY) || '';
  },
  setApiKey(key) {
    localStorage.setItem(KEYS.API_KEY, key);
  },
  clearApiKey() {
    localStorage.removeItem(KEYS.API_KEY);
  },

  // Quiz Configuration (temporary config)
  getQuizConfig() {
    const config = sessionStorage.getItem(KEYS.QUIZ_CONFIG);
    return config ? JSON.parse(config) : null;
  },
  setQuizConfig(config) {
    sessionStorage.setItem(KEYS.QUIZ_CONFIG, JSON.stringify(config));
  },

  // Generated Questions (saved in sessionStorage to prevent loss on reload)
  getQuizQuestions() {
    const questions = sessionStorage.getItem(KEYS.QUIZ_QUESTIONS);
    return questions ? JSON.parse(questions) : null;
  },
  setQuizQuestions(questions) {
    sessionStorage.setItem(KEYS.QUIZ_QUESTIONS, JSON.stringify(questions));
  },

  // Active Draft Attempt answers (auto-saves)
  getQuizAttempt() {
    const attempt = sessionStorage.getItem(KEYS.QUIZ_ATTEMPT);
    return attempt ? JSON.parse(attempt) : {};
  },
  setQuizAttempt(attempt) {
    sessionStorage.setItem(KEYS.QUIZ_ATTEMPT, JSON.stringify(attempt));
  },
  clearQuizAttempt() {
    sessionStorage.removeItem(KEYS.QUIZ_ATTEMPT);
  },

  // Quiz evaluation result
  getQuizResult() {
    const result = sessionStorage.getItem(KEYS.QUIZ_RESULT);
    return result ? JSON.parse(result) : null;
  },
  setQuizResult(result) {
    sessionStorage.setItem(KEYS.QUIZ_RESULT, JSON.stringify(result));
  },

  // Wipe temporary quiz data (for Try Again / New Quiz)
  clearActiveQuiz() {
    sessionStorage.removeItem(KEYS.QUIZ_QUESTIONS);
    sessionStorage.removeItem(KEYS.QUIZ_ATTEMPT);
    sessionStorage.removeItem(KEYS.QUIZ_RESULT);
  }
};
export default Storage;

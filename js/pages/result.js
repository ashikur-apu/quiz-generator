import { initThemeToggle } from '../theme/themeToggle.js';
import Storage from '../storage/localStorage.js';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();

  // Load results
  const result = Storage.getQuizResult();
  const config = Storage.getQuizConfig();

  if (!result || !config) {
    alert("No quiz results found. Redirecting to configuration.");
    window.location.href = 'configure.html';
    return;
  }

  const { stats, aiFeedback, questionResults } = result;

  // DOM Elements
  const perfBadge = document.getElementById('perfBadge');
  const perfTitle = document.getElementById('perfTitle');
  const perfDesc = document.getElementById('perfDesc');
  const scorePercentage = document.getElementById('scorePercentage');
  const scoreProgressCircle = document.getElementById('scoreProgressCircle');

  const metricTotalQ = document.getElementById('metricTotalQ');
  const metricCorrect = document.getElementById('metricCorrect');
  const metricWrong = document.getElementById('metricWrong');
  const metricSkipped = document.getElementById('metricSkipped');
  const metricAccuracy = document.getElementById('metricAccuracy');
  const metricTime = document.getElementById('metricTime');

  const aiFeedbackBlock = document.getElementById('aiFeedbackBlock');
  const reviewList = document.getElementById('reviewList');

  const btnTryAgain = document.getElementById('btnTryAgain');
  const btnNewQuiz = document.getElementById('btnNewQuiz');

  // Populate overall score animation & text details
  scorePercentage.textContent = `${stats.percentage}%`;
  
  // Radial animation using stroke-dashoffset (Circle radius is 70, perimeter is 2 * pi * 70 = 440)
  const offset = 440 - (440 * stats.percentage) / 100;
  // Trigger layout reflow for animation transition to work smoothly
  setTimeout(() => {
    scoreProgressCircle.style.strokeDashoffset = offset;
  }, 100);

  // Set Performance levels
  perfBadge.className = 'performance-badge';
  
  const score = stats.percentage;
  if (score >= 90) {
    perfBadge.textContent = 'Excellent';
    perfBadge.classList.add('excellent');
    perfTitle.textContent = 'Outstanding Work!';
    perfDesc.textContent = 'You have mastered this topic with exceptional precision. Keep challenging yourself!';
  } else if (score >= 75) {
    perfBadge.textContent = 'Very Good';
    perfBadge.classList.add('very-good');
    perfTitle.textContent = 'Strong Performance!';
    perfDesc.textContent = 'Great score! A few more revisions will lead you to complete mastery.';
  } else if (score >= 60) {
    perfBadge.textContent = 'Good';
    perfBadge.classList.add('good');
    perfTitle.textContent = 'Solid Attempt!';
    perfDesc.textContent = 'You have a good grasp of the basics. Review the wrong answers below to improve.';
  } else if (score >= 40) {
    perfBadge.textContent = 'Needs Improvement';
    perfBadge.classList.add('needs-improvement');
    perfTitle.textContent = 'Room to Grow';
    perfDesc.textContent = 'You need to spend more time studying this subject. Try again with a lower difficulty.';
  } else {
    perfBadge.textContent = 'Keep Practicing';
    perfBadge.classList.add('keep-practicing');
    perfTitle.textContent = 'Keep Going!';
    perfDesc.textContent = 'Do not give up. Check out the AI study suggestions and try a new configuration.';
  }

  // Populate metrics
  metricTotalQ.textContent = stats.totalQuestions;
  metricCorrect.textContent = stats.correctAnswers;
  metricWrong.textContent = stats.wrongAnswers;
  metricSkipped.textContent = stats.skippedQuestions;
  metricAccuracy.textContent = `${stats.accuracyRate}%`;
  
  // Format Time Taken (HH:MM:SS)
  const formatTime = (secs) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${hrs > 0 ? hrs + 'h ' : ''}${mins}m ${s}s`;
  };
  metricTime.textContent = formatTime(stats.timeSpentSeconds);

  // Populate AI suggestions
  if (aiFeedback) {
    aiFeedbackBlock.innerHTML = `
      <div class="ai-feedback-group">
        <span class="ai-feedback-label">💡 Strengths</span>
        <p class="ai-feedback-text">${aiFeedback.strengths || 'N/A'}</p>
      </div>
      <div class="ai-feedback-group">
        <span class="ai-feedback-label">⚠️ Areas for Improvement</span>
        <p class="ai-feedback-text">${aiFeedback.weak_areas || 'N/A'}</p>
      </div>
      <div class="ai-feedback-group">
        <span class="ai-feedback-label">📘 Recommended Focus Topics</span>
        <p class="ai-feedback-text">${aiFeedback.recommended_focus_topics || 'N/A'}</p>
      </div>
      <div class="ai-feedback-group">
        <span class="ai-feedback-label">📝 Study Suggestions</span>
        <p class="ai-feedback-text">${aiFeedback.study_suggestions || 'N/A'}</p>
      </div>
      <div class="ai-feedback-group">
        <span class="ai-feedback-label">🚀 Actionable Improvement Plan</span>
        <p class="ai-feedback-text">${aiFeedback.improvement_plan || 'N/A'}</p>
      </div>
    `;
  }

  // Populate review list
  const isBilingual = config.language === 'English + Bangla';
  reviewList.innerHTML = '';

  questionResults.forEach((res, idx) => {
    const q = res.question;
    const card = document.createElement('div');
    card.className = `card review-card ${res.isCorrect ? 'correct' : (res.isSkipped ? 'skipped' : 'wrong')}`;

    // Badge label
    const badge = document.createElement('div');
    badge.className = `review-badge ${res.isCorrect ? 'correct' : (res.isSkipped ? 'skipped' : 'wrong')}`;
    badge.innerHTML = res.isCorrect ? '✓ Correct' : (res.isSkipped ? '⚠ Skipped' : '✗ Incorrect');
    card.appendChild(badge);

    // Question title
    const title = document.createElement('div');
    title.className = 'question-text';
    
    if (isBilingual && q.question_bn) {
      title.innerHTML = `
        <div class="question-text-bilingual">
          <span class="question-text-lang1">${idx + 1}. ${q.question_en}</span>
          <span class="question-text-lang2">${idx + 1}. ${q.question_bn}</span>
        </div>
      `;
    } else {
      title.textContent = `${idx + 1}. ${config.language === 'Bangla' ? (q.question_bn || q.question_en) : (q.question_en || q.question_bn)}`;
    }
    card.appendChild(title);

    // Answers review wrapper
    const answersWrapper = document.createElement('div');
    answersWrapper.className = 'review-answers';

    const userAnsText = res.userAnswer || (config.language === 'Bangla' ? '(উত্তরিত হয়নি)' : '(Not answered)');
    
    let correctAnsText = config.language === 'Bangla' ? (q.correct_answer_bn || q.correct_answer_en || '') : (q.correct_answer_en || q.correct_answer_bn || '');
    
    // For bilingual matches, print both correct answers
    if (isBilingual && q.correct_answer_bn) {
      correctAnsText = `EN: ${q.correct_answer_en} | BN: ${q.correct_answer_bn}`;
    }

    answersWrapper.innerHTML = `
      <div class="review-ans-item">
        <span class="review-ans-label">Your Answer:</span>
        <span style="color: ${res.isCorrect ? 'var(--success-color)' : (res.isSkipped ? '#EAB308' : 'var(--danger-color)')}; font-weight: 600;">
          ${userAnsText}
        </span>
      </div>
      <div class="review-ans-item">
        <span class="review-ans-label">Correct Answer:</span>
        <span style="color: var(--success-color); font-weight: 600;">
          ${correctAnsText}
        </span>
      </div>
    `;
    card.appendChild(answersWrapper);

    // Explanation details
    const explanation = document.createElement('div');
    explanation.className = 'review-explanation';
    
    const expTitle = config.language === 'Bangla' ? 'ব্যাখ্যা:' : 'Explanation:';
    
    if (isBilingual && q.explanation_bn) {
      explanation.innerHTML = `
        <div class="review-explanation-title">${expTitle}</div>
        <div style="display: flex; flex-direction: column; gap: 0.25rem;">
          <p><strong>English:</strong> ${q.explanation_en}</p>
          <p><strong>Bangla:</strong> ${q.explanation_bn}</p>
        </div>
      `;
    } else {
      explanation.innerHTML = `
        <div class="review-explanation-title">${expTitle}</div>
        <p>${config.language === 'Bangla' ? (q.explanation_bn || q.explanation_en || 'কোনো ব্যাখ্যা দেওয়া হয়নি।') : (q.explanation_en || q.explanation_bn || 'No explanation provided.')}</p>
      `;
    }
    card.appendChild(explanation);

    reviewList.appendChild(card);
  });

  // Action listeners
  btnTryAgain.addEventListener('click', () => {
    // Clear active attempt & results (retains config metadata for fresh quiz generator query)
    Storage.clearActiveQuiz();
    
    // Redirect back to quiz loading screen to re-request LLM
    window.location.href = 'loading.html';
  });

  btnNewQuiz.addEventListener('click', () => {
    // Wipes all active quiz parameters
    Storage.clearActiveQuiz();
    
    window.location.href = 'configure.html';
  });
});

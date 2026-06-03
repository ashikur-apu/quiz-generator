import { initThemeToggle } from '../theme/themeToggle.js';
import Storage from '../storage/localStorage.js';
import QuizTimer from '../timer/quizTimer.js';
import AnswerEvaluator from '../api/answerEvaluator.js';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();

  // Load questions and config
  const questions = Storage.getQuizQuestions();
  const config = Storage.getQuizConfig();

  if (!questions || !config) {
    alert("No active quiz found. Starting a new session.");
    window.location.href = 'welcome.html';
    return;
  }

  // Load saved draft attempt answers if any
  let draftAnswers = Storage.getQuizAttempt();
  let timeSpentSeconds = 0;

  // DOM Elements
  const quizTitle = document.getElementById('quizTitle');
  const quizMetaInfo = document.getElementById('quizMetaInfo');
  const questionList = document.getElementById('questionList');
  const timerDisplay = document.getElementById('timerDisplay');
  
  const submitModalOverlay = document.getElementById('submitModalOverlay');
  const modalUnansweredCount = document.getElementById('modalUnansweredCount');
  
  const btnOpenSubmitModal = document.getElementById('btnOpenSubmitModal');
  const btnCancelModal = document.getElementById('btnCancelModal');
  const btnCancelModalAction = document.getElementById('btnCancelModalAction');
  const btnConfirmSubmit = document.getElementById('btnConfirmSubmit');

  const autosaveStatus = document.getElementById('autosaveStatus');

  // Set header details
  quizTitle.textContent = config.topic || "AI Generated Quiz";
  quizMetaInfo.textContent = `Difficulty: ${config.difficulty} | Type: ${config.questionType} | Language: ${config.language}`;

  // Start Live Timer
  const timer = new QuizTimer((formatted, rawSecs) => {
    timerDisplay.textContent = formatted;
    timeSpentSeconds = rawSecs;
  });
  timer.start();

  // Helper: Flash auto-save status indicator
  const triggerAutosaveIndicator = () => {
    autosaveStatus.style.opacity = '1';
    setTimeout(() => {
      autosaveStatus.style.opacity = '0.7';
    }, 1000);
  };

  // Render Questions Vertically
  const renderQuestions = () => {
    questionList.innerHTML = '';
    
    questions.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'card question-card';
      card.id = `q-card-${q.id}`;
      
      const numLabel = document.createElement('div');
      numLabel.className = 'question-num';
      numLabel.textContent = `Question ${idx + 1} of ${questions.length}`;
      card.appendChild(numLabel);

      // Question Title Rendering (Bilingual/English/Bangla support)
      const qText = document.createElement('div');
      qText.className = 'question-text';
      
      const isBilingual = config.language === 'English + Bangla';
      
      if (isBilingual && q.question_bn) {
        qText.innerHTML = `
          <div class="question-text-bilingual">
            <span class="question-text-lang1">${q.question_en}</span>
            <span class="question-text-lang2">${q.question_bn}</span>
          </div>
        `;
      } else {
        qText.textContent = config.language === 'Bangla' ? (q.question_bn || q.question_en || '') : (q.question_en || q.question_bn || '');
      }
      card.appendChild(qText);

      // Options Rendering based on question type
      const optList = document.createElement('div');
      optList.className = 'option-list';

      if (q.type === 'multiple-choice') {
        const optionsEn = q.options_en || [];
        const optionsBn = q.options_bn || [];
        
        optionsEn.forEach((optEn, optIdx) => {
          const optBn = optionsBn[optIdx] || '';
          const optItem = document.createElement('label');
          optItem.className = 'option-item';
          
          const isSelected = draftAnswers[q.id] === optEn;
          if (isSelected) optItem.classList.add('selected');
          
          const optionContent = isBilingual && optBn
            ? `<div class="option-text-bilingual">
                 <span class="option-text-lang1">${optEn}</span>
                 <span class="option-text-lang2">${optBn}</span>
               </div>`
            : `<span class="option-text">${config.language === 'Bangla' ? (optBn || optEn) : (optEn || optBn)}</span>`;

          optItem.innerHTML = `
            <input type="radio" name="q-${q.id}" value="${optEn}" ${isSelected ? 'checked' : ''}>
            ${optionContent}
          `;
          
          optList.appendChild(optItem);
        });

      } else if (q.type === 'true-false') {
        const tfOptions = [
          { en: 'True', bn: 'সত্য' },
          { en: 'False', bn: 'মিথ্যা' }
        ];

        tfOptions.forEach(opt => {
          const optItem = document.createElement('label');
          optItem.className = 'option-item';
          
          const isSelected = draftAnswers[q.id] === opt.en;
          if (isSelected) optItem.classList.add('selected');
          
          const optionContent = isBilingual
            ? `<div class="option-text-bilingual">
                 <span class="option-text-lang1">${opt.en}</span>
                 <span class="option-text-lang2">${opt.bn}</span>
               </div>`
            : `<span class="option-text">${config.language === 'Bangla' ? opt.bn : opt.en}</span>`;

          optItem.innerHTML = `
            <input type="radio" name="q-${q.id}" value="${opt.en}" ${isSelected ? 'checked' : ''}>
            ${optionContent}
          `;
          optList.appendChild(optItem);
        });

      } else {
        // Short question text area
        const textarea = document.createElement('textarea');
        textarea.className = 'form-textarea short-answer-textarea';
        textarea.placeholder = config.language === 'Bangla' ? 'এখানে আপনার উত্তর লিখুন...' : 'Type your answer here...';
        textarea.value = draftAnswers[q.id] || '';
        
        textarea.addEventListener('input', (e) => {
          draftAnswers[q.id] = e.target.value;
          Storage.setQuizAttempt(draftAnswers);
          triggerAutosaveIndicator();
        });
        
        optList.appendChild(textarea);
      }

      card.appendChild(optList);
      questionList.appendChild(card);
    });
  };

  // Add click/select option handlers for multiple choice & true-false options
  questionList.addEventListener('change', (e) => {
    if (e.target.type === 'radio') {
      const qId = e.target.name.split('-')[1];
      const val = e.target.value;
      
      // Update selected class list on labels
      const parentList = e.target.closest('.option-list');
      parentList.querySelectorAll('.option-item').forEach(item => {
        item.classList.remove('selected');
      });
      e.target.closest('.option-item').classList.add('selected');

      // Update draftAnswers
      draftAnswers[qId] = val;
      Storage.setQuizAttempt(draftAnswers);
      triggerAutosaveIndicator();
    }
  });

  renderQuestions();
  triggerAutosaveIndicator();

  // Modal Open Handler
  btnOpenSubmitModal.addEventListener('click', () => {
    // Check skipped questions count
    let answeredCount = Object.keys(draftAnswers).filter(k => String(draftAnswers[k]).trim() !== '').length;
    let skipped = questions.length - answeredCount;
    
    if (skipped > 0) {
      modalUnansweredCount.textContent = `You have left ${skipped} questions unanswered.`;
      modalUnansweredCount.style.color = 'var(--danger-color)';
    } else {
      modalUnansweredCount.textContent = "Great! You have answered all questions.";
      modalUnansweredCount.style.color = 'var(--success-color)';
    }

    submitModalOverlay.classList.add('active');
  });

  // Modal Close Handlers
  const closeModal = () => {
    submitModalOverlay.classList.remove('active');
  };

  btnCancelModal.addEventListener('click', closeModal);
  btnCancelModalAction.addEventListener('click', (e) => {
    e.preventDefault();
    closeModal();
  });

  // Final Submit Action
  btnConfirmSubmit.addEventListener('click', async (e) => {
    e.preventDefault();
    closeModal();
    timer.stop();

    // Disable generate button to prevent duplicate triggers
    btnOpenSubmitModal.disabled = true;
    btnOpenSubmitModal.textContent = "Evaluating answers...";

    try {
      // Grade attempt and fetch AI review analysis
      await AnswerEvaluator.evaluate(questions, draftAnswers, timeSpentSeconds);
      
      // Redirect to results dashboard
      window.location.href = 'result.html';
    } catch (err) {
      console.error(err);
      alert("Submission evaluation failed. Redirecting to result summary.");
      window.location.href = 'result.html';
    }
  });
});

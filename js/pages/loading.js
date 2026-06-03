import { initThemeToggle } from '../theme/themeToggle.js';
import Storage from '../storage/localStorage.js';
import QuizGenerator from '../api/quizGenerator.js';

document.addEventListener('DOMContentLoaded', async () => {
  initThemeToggle();

  // Animating loading dots
  const loadingDots = document.getElementById('loadingDots');
  let dotCount = 0;
  const dotsInterval = setInterval(() => {
    dotCount = (dotCount + 1) % 4;
    loadingDots.textContent = '.'.repeat(dotCount);
  }, 400);

  // DOM elements
  const progressBarFill = document.getElementById('progressBarFill');
  const statusMessage = document.getElementById('statusMessage');

  // Load config parameters
  const config = Storage.getQuizConfig();

  if (!config) {
    clearInterval(dotsInterval);
    alert("Quiz configuration details not found. Redirecting to configuration.");
    window.location.href = 'configure.html';
    return;
  }

  // Extract parsed file contexts from the configuration
  const preparsedTexts = config.preparsedTexts || [];
  
  // Progress Updater Callback
  const handleProgress = (msg, percent) => {
    statusMessage.textContent = msg;
    progressBarFill.style.width = `${percent}%`;
  };

  try {
    // Invoke the Quiz Generator coordinator
    const quizResponse = await QuizGenerator.generate(
      {
        topic: config.topic,
        difficulty: config.difficulty,
        questionType: config.questionType,
        count: config.count,
        language: config.language
      },
      [], // Files already pre-parsed and passed in preparsedTexts
      (msg, percent) => {
        // Handle pre-parsed file progress inclusion or standard progress
        if (preparsedTexts.length > 0 && percent < 40) {
          handleProgress("Analyzing study documents...", Math.max(percent, 25));
        } else {
          handleProgress(msg, percent);
        }
      }
    );

    // Overwrite the file context references if pre-parsed was loaded
    if (preparsedTexts.length > 0) {
      // Re-trigger call using parsed text data injection
      const finalPromptBuilderConfig = {
        ...config,
        fileContexts: preparsedTexts
      };
      
      handleProgress("Structuring content with reference files...", 60);
      
      // Let's call the generator with injected texts
      const finalQuiz = await QuizGenerator.generate(
        finalPromptBuilderConfig,
        [],
        (msg, percent) => handleProgress(msg, percent)
      );
    }

    // Stop dots animation
    clearInterval(dotsInterval);

    // Navigate to Quiz Attempt Page
    window.location.href = 'quiz.html';

  } catch (error) {
    clearInterval(dotsInterval);
    console.error("AI Quiz generation failed:", error);
    
    statusMessage.style.color = 'var(--danger-color)';
    statusMessage.textContent = `Error: ${error.message || 'Generation failed'}`;
    progressBarFill.style.backgroundColor = 'var(--danger-color)';

    setTimeout(() => {
      alert(`Quiz Generation Failed: ${error.message || 'Something went wrong.'}\n\nPlease check your API key and topic details, or try again in demo mode.`);
      window.location.href = 'configure.html';
    }, 2000);
  }
});

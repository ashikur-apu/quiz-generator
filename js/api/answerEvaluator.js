import PromptBuilder from './promptBuilder.js';
import GeminiApi from './gemini.js';
import Storage from '../storage/localStorage.js';

export const AnswerEvaluator = {
  /**
   * Evaluates the answers and compiles statistics + AI feedback.
   * @param {Array} questions - Generated questions
   * @param {Object} userAnswers - User answers mapping questionId -> string
   * @param {number} timeSpentSeconds - Time spent in seconds
   * @returns {Promise<Object>} Final evaluation result
   */
  async evaluate(questions, userAnswers, timeSpentSeconds) {
    let correctAnswers = 0;
    let wrongAnswers = 0;
    let skippedQuestions = 0;

    const questionResults = questions.map(q => {
      const uAns = userAnswers[q.id];
      const isSkipped = uAns === undefined || uAns === null || String(uAns).trim() === '';
      
      let isCorrect = false;

      if (isSkipped) {
        skippedQuestions++;
      } else {
        // Compare answers (ignore case and whitespace)
        const normalize = (val) => String(val).trim().toLowerCase();
        
        const correctEn = q.correct_answer_en ? normalize(q.correct_answer_en) : '';
        const correctBn = q.correct_answer_bn ? normalize(q.correct_answer_bn) : '';
        const userNorm = normalize(uAns);

        if (q.type === 'multiple-choice' || q.type === 'true-false') {
          isCorrect = (userNorm === correctEn) || (correctBn && userNorm === correctBn);
        } else {
          // Short answer check. Basic matching for local/simulated fallback.
          // AI evaluation will give deeper context, but locally we do basic substring check.
          isCorrect = correctEn ? userNorm.includes(correctEn) || correctEn.includes(userNorm) : false;
        }

        if (isCorrect) {
          correctAnswers++;
        } else {
          wrongAnswers++;
        }
      }

      return {
        id: q.id,
        question: q,
        userAnswer: uAns || '',
        isCorrect,
        isSkipped
      };
    });

    const totalQuestions = questions.length;
    const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
    const accuracyRate = (totalQuestions - skippedQuestions) > 0 
      ? Math.round((correctAnswers / (totalQuestions - skippedQuestions)) * 100) 
      : 0;

    // Performance level mapping
    let performanceLevel = 'Keep Practicing';
    if (percentage >= 90) performanceLevel = 'Excellent';
    else if (percentage >= 75) performanceLevel = 'Very Good';
    else if (percentage >= 60) performanceLevel = 'Good';
    else if (percentage >= 40) performanceLevel = 'Needs Improvement';

    const stats = {
      totalQuestions,
      correctAnswers,
      wrongAnswers,
      skippedQuestions,
      percentage,
      accuracyRate,
      timeSpentSeconds,
      performanceLevel
    };

    // 2. Fetch AI feedback
    let aiFeedback = null;
    try {
      const evaluationPrompt = PromptBuilder.buildEvaluationPrompt(questions, userAnswers, stats);
      aiFeedback = await GeminiApi.generateContent(evaluationPrompt);
    } catch (error) {
      console.error("AI review evaluation failed. Using fallback.", error);
      aiFeedback = {
        strengths: "Your conceptual understanding of the topic is notable.",
        weak_areas: "Review key terminology and detailed parameter explanations.",
        recommended_focus_topics: "1. Core Principles\n2. Analytical Mechanics\n3. Dynamic Optimizations",
        study_suggestions: "Try creating summaries of each topic section and practice structured testing.",
        improvement_plan: "Spend 15 minutes reviewing incorrect items and explaining them in your own words."
      };
    }

    const finalResult = {
      stats,
      aiFeedback,
      questionResults
    };

    // Save final result to storage
    Storage.setQuizResult(finalResult);

    return finalResult;
  }
};
export default AnswerEvaluator;

/**
 * BrainyQ AI Prompt Construction Utility
 */
export const PromptBuilder = {
  /**
   * Builds the quiz generation prompt.
   * @param {Object} config - The quiz configuration parameters
   * @returns {string} Fully formatted text prompt for the LLM.
   */
  buildQuizPrompt(config) {
    const { topic, difficulty, questionType, count, language, fileContexts } = config;

    let fileContentPrompt = '';
    if (fileContexts && fileContexts.length > 0) {
      fileContentPrompt = `Use the following parsed content extracted from uploaded study materials to generate questions:\n\n${fileContexts.join('\n\n')}\n\n`;
    }

    const jsonSchema = {
      type: "object",
      properties: {
        quiz_title: { type: "string" },
        questions: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "integer" },
              type: { type: "string", enum: ["multiple-choice", "true-false", "short-question"] },
              difficulty: { type: "string", enum: ["Easy", "Medium", "Hard", "Expert"] },
              question_en: { type: "string", description: "Question text in English" },
              question_bn: { type: "string", description: "Question text in Bangla (if bilingual or Bangla selected)" },
              options_en: { 
                type: "array", 
                items: { type: "string" },
                description: "Array of exactly 5 options (only for multiple-choice, empty otherwise) in English"
              },
              options_bn: { 
                type: "array", 
                items: { type: "string" },
                description: "Array of exactly 5 options (only for multiple-choice, empty otherwise) in Bangla"
              },
              correct_answer_en: { type: "string", description: "Correct answer in English. For multiple-choice, must match one of options_en. For true-false, must be 'True' or 'False'" },
              correct_answer_bn: { type: "string", description: "Correct answer in Bangla (if bilingual or Bangla selected). For true-false, must be 'সত্য' or 'মিথ্যা'" },
              explanation_en: { type: "string", description: "Detailed explanation of correct answer in English" },
              explanation_bn: { type: "string", description: "Detailed explanation of correct answer in Bangla (if bilingual or Bangla selected)" }
            },
            required: ["id", "type", "difficulty"]
          }
        }
      },
      required: ["quiz_title", "questions"]
    };

    return `
      You are an elite academic quiz designer. Generate a high-quality academic quiz based on the user topic and references.

      ---
      Topic / Quiz Scope: 
      "${topic}"
      
      Difficulty Level: ${difficulty}
      Question Type: ${questionType}
      Number of Questions: ${count}
      Language Preference: ${language}
      ---
      ${fileContentPrompt}
      
      ## Specific Generation Rules:
      1. Difficulty should be strictly "${difficulty}".
      2. Question Type should be "${questionType}".
         - For "multiple-choice", provide EXACTLY 5 options.
         - For "true-false", generate statements that can be marked True or False.
         - For "short-question", generate questions that require a brief text response.
      3. Language Setup:
         - If language is "English", fill only "en" fields (e.g., question_en, options_en, correct_answer_en, explanation_en). Leave "bn" fields empty or null.
         - If language is "Bangla", you MUST populate all Bangla "bn" fields (question_bn, options_bn, correct_answer_bn, explanation_bn) translated to Bangla. You should also fill out the corresponding "en" fields with their English equivalents so both fields are populated.
         - If language is "English + Bangla" (Bilingual), you MUST populate BOTH "en" and "bn" fields for every question. Translate accurately.
      4. Make questions academic, challenging, and strictly relevant to the topic. Do not generate generic trivia.
      5. STRICT CONTEXTUAL COMPLIANCE: If study material files are uploaded (provided in the context above), you MUST generate all questions, answers, and explanations strictly and exclusively from the text content of those files. You are strictly forbidden from utilizing any external knowledge, facts, or details not explicit in the provided files. Every question must be directly traceable to a statement or concept described in the study materials.

      ## Output Format:
      Return the output strictly in JSON format matching the following JSON Schema:
      ${JSON.stringify(jsonSchema, null, 2)}
    `;
  },

  /**
   * Builds the AI Review Prompt for grading & suggestions.
   * @param {Array} questions - The generated questions
   * @param {Object} answers - The user's answers
   * @param {Object} stats - Grading stats
   * @returns {string} Fully formatted text prompt for evaluation.
   */
  buildEvaluationPrompt(questions, answers, stats) {
    const quizSummary = questions.map(q => {
      const userAns = answers[q.id] || '(Skipped)';
      const correctAns = q.correct_answer_en || q.correct_answer_bn || '';
      return `Q${q.id}: ${q.question_en || q.question_bn}
      User Answer: ${userAns}
      Correct Answer: ${correctAns}
      Explanation: ${q.explanation_en || q.explanation_bn || ''}`;
    }).join('\n\n');

    const jsonSchema = {
      type: "object",
      properties: {
        strengths: { type: "string", description: "Highlight areas/skills user excelled in based on answers" },
        weak_areas: { type: "string", description: "Highlight topics/concepts the user struggled with" },
        recommended_focus_topics: { type: "string", description: "Provide 3 specific focus topics to revise" },
        study_suggestions: { type: "string", description: "Actionable study steps" },
        improvement_plan: { type: "string", description: "A concrete weekly plan or strategy to get better" }
      },
      required: ["strengths", "weak_areas", "recommended_focus_topics", "study_suggestions", "improvement_plan"]
    };

    return `
      You are an academic advisor. Analyze the student's quiz attempt performance.
      
      ## Quiz Attempt Summary:
      Total Questions: ${stats.totalQuestions}
      Correct Answers: ${stats.correctAnswers}
      Wrong Answers: ${stats.wrongAnswers}
      Skipped Questions: ${stats.skippedQuestions}
      Score: ${stats.percentage}%
      
      ---
      ## Detailed Attempt Log:
      ${quizSummary}
      ---
      
      Provide tailored feedback, strengths, weak areas, and actionable recommendations.
      Return the output strictly in JSON format matching the following JSON Schema:
      ${JSON.stringify(jsonSchema, null, 2)}
    `;
  }
};
export default PromptBuilder;

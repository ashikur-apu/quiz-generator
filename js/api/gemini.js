import GEMINI_CONFIG from '../config/geminiConfig.js';

export const GeminiApi = {
  /**
   * Calls the Gemini API using the stored API key or falls back to mock mode if key is missing.
   * @param {string} prompt 
   * @returns {Promise<Object>} Evaluated JSON response.
   */
  async generateContent(prompt) {
    const apiKey = GEMINI_CONFIG.getApiKey();

    if (!apiKey) {
      console.warn("No Gemini API key configured. BrainyQ is running in Mock Demo mode.");
      return this.generateMockResponse(prompt);
    }

    const url = `${GEMINI_CONFIG.getApiUrl()}/${GEMINI_CONFIG.modelName}:generateContent?key=${apiKey}`;

    const requestBody = {
      contents: [{ parts: [{ text: prompt }] }],
      safetySettings: GEMINI_CONFIG.safetySettings,
      generationConfig: GEMINI_CONFIG.generationConfig
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!rawText) {
        throw new Error("Empty candidate response received from Gemini API");
      }

      // Clean Markdown markers if present
      const cleanJsonStr = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJsonStr);
    } catch (error) {
      console.error("Gemini API call failed:", error);
      throw error;
    }
  },

  /**
   * Generates a realistic academic quiz/evaluation mock JSON to support running locally without API key.
   */
  generateMockResponse(prompt) {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simple heuristic to check if it's a quiz request or analysis/feedback request
        if (prompt.includes("quiz_title")) {
          // Parse info from prompt to make mock dynamic
          const isBilingual = prompt.includes("English + Bangla");
          const isBanglaOnly = prompt.includes("Language Preference: Bangla");
          const needsBangla = isBilingual || isBanglaOnly;
          
          // Extract topic dynamically
          const topicMatch = prompt.match(/Topic \/ Quiz Scope:\s*[\r\n]*\s*\"([^\"]+)\"/i);
          const userTopic = topicMatch ? topicMatch[1].trim() : "Custom Academic Topic";

          const questionTypeMatch = prompt.match(/Question Type:\s*([^\n\r]+)/);
          const type = questionTypeMatch ? questionTypeMatch[1].toLowerCase().trim() : 'multiple-choice';
          const isTf = type.includes('true') || type.includes('tf') || type.includes('t/f') || type.includes('false');
          const isShort = type.includes('short');

          const questions = [];
          const countMatch = prompt.match(/Number of Questions:\s*(\d+)/);
          const count = countMatch ? parseInt(countMatch[1]) : 5;

          for (let i = 1; i <= count; i++) {
            const qItem = {
              id: i,
              type: isTf ? 'true-false' : (isShort ? 'short-question' : 'multiple-choice'),
              difficulty: 'Medium',
              question_en: `Which of the following statements represents a fundamental principle of "${userTopic}"?`,
              question_bn: needsBangla ? `নিচের কোন বিবৃতিটি "${userTopic}" এর একটি মৌলিক নীতি প্রকাশ করে?` : null,
              options_en: null,
              options_bn: null,
              correct_answer_en: '',
              correct_answer_bn: null,
              explanation_en: `This explanation describes the foundational concepts and validation rules surrounding "${userTopic}".`,
              explanation_bn: needsBangla ? `এই ব্যাখ্যাটি "${userTopic}" এর মূল ধারণা এবং যাচাইকরণের নিয়মগুলি বর্ণনা করে।` : null
            };

            if (qItem.type === 'multiple-choice') {
              qItem.options_en = [
                `Option A: Primary validation criteria of ${userTopic}`,
                `Option B: Standard core mechanism associated with ${userTopic}`,
                `Option C: Secondary auxiliary parameter of ${userTopic}`,
                `Option D: Theoretical boundary condition of ${userTopic}`,
                `Option E: Historical background context of ${userTopic}`
              ];
              qItem.correct_answer_en = qItem.options_en[1]; // Option B

              if (needsBangla) {
                qItem.options_bn = [
                  `অপশন ক: ${userTopic} এর প্রাথমিক বৈধতার মানদণ্ড`,
                  `অপশন খ: ${userTopic} এর সাথে সম্পর্কিত আদর্শ মূল মেকানিজম`,
                  `অপশন গ: ${userTopic} এর গৌণ সহায়ক প্যারামিটার`,
                  `অপশন ঘ: ${userTopic} এর তাত্ত্বিক সীমানা শর্ত`,
                  `অপশন ঙ: ${userTopic} এর ঐতিহাসিক পটভূমি`
                ];
                qItem.correct_answer_bn = qItem.options_bn[1]; // অপশন খ
              }
            } else if (qItem.type === 'true-false') {
              qItem.question_en = `Is it true that "${userTopic}" operates as a core framework in modern research studies?`;
              qItem.question_bn = needsBangla ? `এটি কি সত্য যে "${userTopic}" আধুনিক গবেষণা শিক্ষায় একটি মূল কাঠামো হিসেবে কাজ করে?` : null;
              
              qItem.options_en = ["True", "False"];
              qItem.correct_answer_en = "True";

              if (needsBangla) {
                qItem.options_bn = ["সত্য", "মিথ্যা"];
                qItem.correct_answer_bn = "সত্য";
              }
            } else {
              // short answer
              qItem.question_en = `Describe the core purpose and practical utility of "${userTopic}" in academic applications.`;
              qItem.question_bn = needsBangla ? `শিক্ষায়নিক প্রয়োগে "${userTopic}" এর মূল উদ্দেশ্য এবং ব্যবহারিক উপযোগিতা বর্ণনা করুন।` : null;
              
              qItem.correct_answer_en = `To optimize performance and structure knowledge regarding ${userTopic}.`;
              if (needsBangla) {
                qItem.correct_answer_bn = `${userTopic} সম্পর্কিত পারফরম্যান্স অপ্টিমাইজ এবং জ্ঞান কাঠামো উন্নত করা।`;
              }
            }

            questions.push(qItem);
          }

          resolve({
            quiz_title: "Mock AI Generated Quiz",
            questions: questions
          });
        } else {
          // Evaluation prompt mock
          resolve({
            strengths: "You showed a solid understanding of structural patterns, core abstractions, and primary system mechanics.",
            weak_areas: "You could improve on detailed edge-cases, optimization rules, and language translations.",
            recommended_focus_topics: "1. Advanced CPU Scheduling\n2. Algorithmic Complexity Bounds\n3. System Resource Distribution Models",
            study_suggestions: "Create structured flashcards for key terms, solve mock computational problems weekly, and practice writing explanations.",
            improvement_plan: "Spend 20 minutes daily reviewing weak items, starting with conceptual overviews before attempting complex tasks."
          });
        }
      }, 1500);
    });
  }
};
export default GeminiApi;

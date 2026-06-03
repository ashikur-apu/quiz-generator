import FileParser from './fileParser.js';
import PromptBuilder from './promptBuilder.js';
import GeminiApi from './gemini.js';
import Storage from '../storage/localStorage.js';

export const QuizGenerator = {
  /**
   * Generates a quiz based on configuration and files.
   * @param {Object} config - Configuration object
   * @param {Array<File>} files - List of uploaded files
   * @param {Function} onProgress - Progress callback (message, percentage)
   */
  async generate(config, files, onProgress = () => {}) {
    try {
      // 1. Analyze and parse files
      const fileContexts = [];
      if (files && files.length > 0) {
        onProgress("Analyzing Files...", 15);
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const progressStep = 15 + Math.round((i / files.length) * 20);
          onProgress(`Extracting Knowledge from ${file.name}...`, progressStep);
          
          const text = await FileParser.parse(file);
          fileContexts.push(text);
        }
      }

      // 2. Build prompt
      onProgress("Understanding Context...", 45);
      const quizConfig = {
        ...config,
        fileContexts
      };
      
      // Save config to storage
      Storage.setQuizConfig(config);

      onProgress("Building Questions...", 60);
      const prompt = PromptBuilder.buildQuizPrompt(quizConfig);

      // 3. Request Gemini API
      onProgress("Generating Answers...", 75);
      const responseData = await GeminiApi.generateContent(prompt);

      onProgress("Creating Explanations...", 90);
      
      // Validate response structure
      if (!responseData || !responseData.questions) {
        throw new Error("Invalid response format received from AI.");
      }

      // Save generated questions to storage
      Storage.setQuizQuestions(responseData.questions);
      
      // Clear previous draft attempt on successful generation
      Storage.clearQuizAttempt();

      onProgress("Almost Ready...", 98);
      
      // Artificial delay for smooth experience
      await new Promise(resolve => setTimeout(resolve, 800));
      onProgress("Done!", 100);

      return responseData;
    } catch (error) {
      console.error("Quiz Generator Error:", error);
      throw error;
    }
  }
};
export default QuizGenerator;

import Storage from '../storage/localStorage.js';

export const GEMINI_CONFIG = {
  // Use Gemini 1.5 Flash as standard for quiz generation tasks
  modelName: 'gemini-1.5-flash',
  
  // API URL
  getApiUrl() {
    return 'https://generativelanguage.googleapis.com/v1beta/models';
  },

  // Retrieval helper for API keys
  getApiKey() {
    return Storage.getApiKey();
  },

  // Safety settings for academic content
  safetySettings: [
    {
      category: 'HARM_CATEGORY_HARASSMENT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE',
    },
    {
      category: 'HARM_CATEGORY_HATE_SPEECH',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE',
    },
    {
      category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE',
    },
    {
      category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE',
    },
  ],

  // Common JSON Schema request configuration
  generationConfig: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 8192,
    responseMimeType: 'application/json'
  }
};
export default GEMINI_CONFIG;

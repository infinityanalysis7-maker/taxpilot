
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * PRODUCTION-GRADE AI CONFIGURATION
 * Optimized for resilience and reliability.
 */
export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.5-flash',
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_ONLY_HIGH',
      }
    ],
    // High temperature for creative tax advice, low for HSN classification
  }
});

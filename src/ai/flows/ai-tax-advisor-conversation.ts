'use server';
/**
 * @fileOverview An AI-powered chat interface for Indian tax regulations.
 *
 * - aiTaxAdvisorConversation - A function that handles the AI tax advisor chat process.
 * - AITaxAdvisorConversationInput - The input type for the aiTaxAdvisorConversation function.
 * - AITaxAdvisorConversationOutput - The return type for the aiTaxAdvisorConversation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AITaxAdvisorConversationInputSchema = z.object({
  question: z.string().describe('The user\'s tax question about Indian GST or income tax.'),
  chatHistory: z.array(
    z.object({
      role: z.enum(['user', 'model']),
      content: z.string(),
    })
  ).optional().describe('Previous chat messages to maintain conversation context.'),
});
export type AITaxAdvisorConversationInput = z.infer<typeof AITaxAdvisorConversationInputSchema>;

const AITaxAdvisorConversationOutputSchema = z.object({
  answer: z.string().describe('The AI tax advisor\'s precise answer to the question, citing relevant Indian tax sections.'),
});
export type AITaxAdvisorConversationOutput = z.infer<typeof AITaxAdvisorConversationOutputSchema>;

export async function aiTaxAdvisorConversation(input: AITaxAdvisorConversationInput): Promise<AITaxAdvisorConversationOutput> {
  return aiTaxAdvisorConversationFlow(input);
}

const aiTaxAdvisorPrompt = ai.definePrompt({
  name: 'aiTaxAdvisorPrompt',
  input: { schema: AITaxAdvisorConversationInputSchema },
  output: { schema: AITaxAdvisorConversationOutputSchema },
  system: "You are TaxPilot AI, India's expert GST and income tax advisor. Answer only India tax questions. Be precise, cite sections.",
  prompt: `
{{#if chatHistory}}
  {{#each chatHistory}}
    {{role}}: {{content}}
  {{/each}}
{{/if}}
user: {{{question}}}
model:`,
});

const aiTaxAdvisorConversationFlow = ai.defineFlow(
  {
    name: 'aiTaxAdvisorConversationFlow',
    inputSchema: AITaxAdvisorConversationInputSchema,
    outputSchema: AITaxAdvisorConversationOutputSchema,
  },
  async (input) => {
    const { output } = await aiTaxAdvisorPrompt(input);
    return output!;
  }
);

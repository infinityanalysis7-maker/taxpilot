
'use server';
/**
 * @fileOverview AI flow to suggest HSN/SAC codes and GST rates for products/services.
 *
 * - findHsnCode - A function that returns tax category suggestions based on description.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FindHsnCodeInputSchema = z.object({
  description: z.string().describe('The description of the product or service.'),
});
export type FindHsnCodeInput = z.infer<typeof FindHsnCodeInputSchema>;

const FindHsnCodeOutputSchema = z.object({
  hsnCode: z.string().describe('The suggested 4, 6, or 8 digit HSN/SAC code.'),
  gstRate: z.number().describe('The applicable GST percentage (e.g., 5, 12, 18, 28).'),
  rationale: z.string().describe('Brief explanation for the classification.'),
});
export type FindHsnCodeOutput = z.infer<typeof FindHsnCodeOutputSchema>;

export async function findHsnCode(input: FindHsnCodeInput): Promise<FindHsnCodeOutput> {
  return findHsnCodeFlow(input);
}

const hsnPrompt = ai.definePrompt({
  name: 'hsnPrompt',
  input: { schema: FindHsnCodeInputSchema },
  output: { schema: FindHsnCodeOutputSchema },
  system: "You are an expert Indian GST officer specializing in HSN/SAC classification. Provide the most accurate codes and rates.",
  prompt: `
Determine the HSN (for goods) or SAC (for services) code and the current GST rate for: 
"{{{description}}}"

If multiple rates exist based on value (e.g., footwear/textiles), suggest the most common one and mention it in the rationale.`,
});

const findHsnCodeFlow = ai.defineFlow(
  {
    name: 'findHsnCodeFlow',
    inputSchema: FindHsnCodeInputSchema,
    outputSchema: FindHsnCodeOutputSchema,
  },
  async (input) => {
    const { output } = await hsnPrompt(input);
    return output!;
  }
);


'use server';
/**
 * @fileOverview AI-powered receipt scanning for expense tracking.
 *
 * - processReceipt - Extracts financial data from a receipt image.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ProcessReceiptInputSchema = z.object({
  photoDataUri: z.string().describe("Base64 encoded image of the receipt."),
});
export type ProcessReceiptInput = z.infer<typeof ProcessReceiptInputSchema>;

const ProcessReceiptOutputSchema = z.object({
  merchantName: z.string().describe("The name of the business or store."),
  merchantGstin: z.string().optional().describe("The GSTIN found on the receipt."),
  date: z.string().describe("The date on the receipt in YYYY-MM-DD format."),
  totalAmount: z.number().describe("Total amount paid including tax."),
  gstAmount: z.number().describe("The specific GST component amount."),
  category: z.string().describe("Expense category (e.g., Office Supplies, Travel, Software)."),
  confidence: z.number().describe("AI confidence score 0-1."),
});
export type ProcessReceiptOutput = z.infer<typeof ProcessReceiptOutputSchema>;

export async function processReceipt(input: ProcessReceiptInput): Promise<ProcessReceiptOutput> {
  return processReceiptFlow(input);
}

const receiptPrompt = ai.definePrompt({
  name: 'receiptPrompt',
  input: { schema: ProcessReceiptInputSchema },
  output: { schema: ProcessReceiptOutputSchema },
  system: "You are an expert Indian tax auditor. Extract data from business receipts accurately.",
  prompt: `
Look at the attached receipt image: {{media url=photoDataUri}}

Extract the following information:
1. Merchant Name
2. Merchant GSTIN (look for 'GSTIN' or 'GST' followed by alphanumeric code)
3. Transaction Date (normalize to YYYY-MM-DD)
4. Total Amount
5. GST Amount (if not explicitly stated, estimate based on item totals)
6. Category (Office Supplies, Rent, Utilities, Software, Meals, Travel)

Be precise. If text is blurry, provide your best high-confidence estimate.`,
});

const processReceiptFlow = ai.defineFlow(
  {
    name: 'processReceiptFlow',
    inputSchema: ProcessReceiptInputSchema,
    outputSchema: ProcessReceiptOutputSchema,
  },
  async (input) => {
    const { output } = await receiptPrompt(input);
    return output!;
  }
);

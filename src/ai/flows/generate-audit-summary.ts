'use server';
/**
 * @fileOverview AI flow to generate an executive audit summary for business reports.
 *
 * - generateAuditSummary - Analyzes financial data and returns a professional summary.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateAuditSummaryInputSchema = z.object({
  totalSales: z.number(),
  totalTax: z.number(),
  clientCount: z.number(),
  topClient: z.string().optional(),
  recentInvoices: z.array(z.object({
    clientName: z.string(),
    amount: z.number(),
    status: z.string(),
  })),
});
export type GenerateAuditSummaryInput = z.infer<typeof GenerateAuditSummaryInputSchema>;

const GenerateAuditSummaryOutputSchema = z.object({
  narrative: z.string().describe('A professional executive summary of the business compliance and financial health.'),
  recommendations: z.array(z.string()).describe('List of 3 tactical recommendations for the CA or business owner.'),
});
export type GenerateAuditSummaryOutput = z.infer<typeof GenerateAuditSummaryOutputSchema>;

export async function generateAuditSummary(input: GenerateAuditSummaryInput): Promise<GenerateAuditSummaryOutput> {
  return generateAuditSummaryFlow(input);
}

const auditSummaryPrompt = ai.definePrompt({
  name: 'auditSummaryPrompt',
  input: { schema: GenerateAuditSummaryInputSchema },
  output: { schema: GenerateAuditSummaryOutputSchema },
  system: "You are a Senior Chartered Accountant auditor. Provide high-fidelity, professional business narratives.",
  prompt: `
Review the following business data for the current period:
- Total Taxable Sales: ₹{{totalSales}}
- Total GST Liability: ₹{{totalTax}}
- Active Client Nodes: {{clientCount}}
{{#if topClient}}- Primary Entity: {{topClient}}{{/if}}

Recent Transactions Summary:
{{#each recentInvoices}}
- {{clientName}}: ₹{{amount}} (Status: {{status}})
{{/each}}

Generate a concise Executive Audit Narrative and exactly 3 tactical recommendations for tax optimization or compliance integrity.`,
});

const generateAuditSummaryFlow = ai.defineFlow(
  {
    name: 'generateAuditSummaryFlow',
    inputSchema: GenerateAuditSummaryInputSchema,
    outputSchema: GenerateAuditSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await auditSummaryPrompt(input);
    return output!;
  }
);

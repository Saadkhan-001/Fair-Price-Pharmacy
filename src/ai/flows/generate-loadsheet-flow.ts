'use server';
/**
 * @fileOverview An AI flow to generate a daily loadsheet from inventory data.
 *
 * - generateLoadsheet - A function that analyzes inventory and creates a loadsheet.
 * - GenerateLoadsheetInput - The input type for the generateLoadsheet function.
 * - GenerateLoadsheetOutput - The return type for the generateLoadsheet function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { Product } from '@/lib/products';

const GenerateLoadsheetInputSchema = z.array(
    z.object({
        id: z.string(),
        name: z.string(),
        stock: z.number(),
        expiryDate: z.string().optional(),
    })
);
export type GenerateLoadsheetInput = z.infer<typeof GenerateLoadsheetInputSchema>;

const GenerateLoadsheetOutputSchema = z.object({
  summary: z.string().describe('A brief, one-sentence summary of the loadsheet, mentioning the number of items needing attention.'),
  criticalItems: z.array(z.string()).describe('A list of the top 3 most critical items that need immediate attention, with a brief reason (e.g., "Panadol - Only 2 left").'),
  recommendations: z.array(z.string()).describe('A list of 2-3 actionable recommendations for the pharmacy manager (e.g., "Order more pain relievers", "Check for soon-to-expire items").'),
});
export type GenerateLoadsheetOutput = z.infer<typeof GenerateLoadsheetOutputSchema>;


export async function generateLoadsheet(input: GenerateLoadsheetInput): Promise<GenerateLoadsheetOutput> {
  return generateLoadsheetFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLoadsheetPrompt',
  input: { schema: GenerateLoadsheetInputSchema },
  output: { schema: GenerateLoadsheetOutputSchema },
  prompt: `You are an expert pharmacy operations manager. Your task is to analyze a list of products that are either low in stock or expiring soon and generate a concise, actionable daily loadsheet.

Today's date is ${new Date().toDateString()}.

Here is the list of products requiring attention:
{{#each this}}
- {{name}}: Stock: {{stock}}, Expiry: {{#if expiryDate}}{{expiryDate}}{{else}}N/A{{/if}}
{{/each}}

Based on this data, please provide:
1.  A one-sentence summary of the situation.
2.  A list of the top 3 most critical items to address first.
3.  A short list of 2-3 practical recommendations for a manager.

Focus on being clear and concise. The goal is to help the pharmacy staff quickly understand priorities.`,
});

const generateLoadsheetFlow = ai.defineFlow(
  {
    name: 'generateLoadsheetFlow',
    inputSchema: GenerateLoadsheetInputSchema,
    outputSchema: GenerateLoadsheetOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

    
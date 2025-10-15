'use server';

/**
 * @fileOverview This file defines a Genkit flow for explaining code logic and functions.
 *
 * It exports:
 * - `explainCode`: An async function that takes repository content and returns an explanation.
 * - `ExplainCodeInput`: The input type for the `explainCode` function.
 * - `ExplainCodeOutput`: The output type for the `explainCode` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainCodeInputSchema = z.object({
  repoContent: z.string().describe('The content of the repository to explain.'),
});
export type ExplainCodeInput = z.infer<
  typeof ExplainCodeInputSchema
>;

const ExplainCodeOutputSchema = z.object({
  explanation: z
    .string()
    .describe(
      'A detailed explanation of the code, breaking down the logic and functionality of each part.'
    ),
});
export type ExplainCodeOutput = z.infer<
  typeof ExplainCodeOutputSchema
>;

export async function explainCode(
  input: ExplainCodeInput
): Promise<ExplainCodeOutput> {
  return explainCodeFlow(input);
}

const explainCodePrompt = ai.definePrompt({
  name: 'explainCodePrompt',
  input: {schema: ExplainCodeInputSchema},
  output: {schema: ExplainCodeOutputSchema},
  prompt: `You are an expert software architect specializing in code analysis and documentation.

  Based on the provided repository content, provide a detailed, file-by-file explanation of the code's logic and its functions.
  For each file, describe its overall purpose and its role within the project. Then, for each significant function, class, or component within the file, explain its specific purpose, parameters, return values, and core logic.
  Use markdown for clear formatting, including headings for each file. Be as detailed and comprehensive as possible to give a full and complete understanding of the codebase.

  Repository Content:
  \`\`\`
  {{{repoContent}}}
  \`\`\`
  `,
});

const explainCodeFlow = ai.defineFlow(
  {
    name: 'explainCodeFlow',
    inputSchema: ExplainCodeInputSchema,
    outputSchema: ExplainCodeOutputSchema,
  },
  async input => {
    const {output} = await explainCodePrompt(input);
    return output!;
  }
);

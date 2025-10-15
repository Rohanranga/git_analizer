'use server';

/**
 * @fileOverview This file defines a Genkit flow for identifying potential bugs and security vulnerabilities in a code repository.
 *
 * It exports:
 * - `identifyBugs`: An async function that takes a repository's content and returns a list of potential bugs.
 * - `IdentifyBugsInput`: The input type for the `identifyBugs` function.
 * - `IdentifyBugsOutput`: The output type for the `identifyBugs` function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IdentifyBugsInputSchema = z.object({
  repoContent: z.string().describe('The content of the repository to analyze.'),
});
export type IdentifyBugsInput = z.infer<typeof IdentifyBugsInputSchema>;

export const BugSchema = z.object({
  title: z.string().describe('A concise title for the identified bug or vulnerability.'),
  description: z.string().describe('A detailed description of the issue, its potential impact, and a suggested fix. Use markdown for formatting.'),
  fileName: z.string().describe('The name of the file where the bug is located.'),
  severity: z.enum(['Low', 'Medium', 'High']).describe('The estimated severity of the bug (Low, Medium, or High).'),
});
export type Bug = z-infer<typeof BugSchema>;

const IdentifyBugsOutputSchema = z.object({
  bugs: z.array(BugSchema).describe('A list of potential bugs and security vulnerabilities found in the code.'),
});
export type IdentifyBugsOutput = z.infer<typeof IdentifyBugsOutputSchema>;

export async function identifyBugs(
  input: IdentifyBugsInput
): Promise<IdentifyBugsOutput> {
  return identifyBugsFlow(input);
}

const identifyBugsPrompt = ai.definePrompt({
  name: 'identifyBugsPrompt',
  input: { schema: IdentifyBugsInputSchema },
  output: { schema: IdentifyBugsOutputSchema },
  prompt: `You are an expert security analyst and senior software engineer. Your task is to perform a thorough review of the provided code repository to identify potential bugs, security vulnerabilities, and anti-patterns.

  For each issue you find, provide a clear title, a detailed description of the problem and its potential impact, the name of the affected file, and a severity rating (Low, Medium, or High).
  Focus on issues like:
  - Security vulnerabilities (e.g., XSS, CSRF, insecure API keys)
  - Common logical errors
  - Race conditions
  - Performance bottlenecks
  - Deprecated API usage
  - Error handling issues

  If no bugs or vulnerabilities are found, return an empty array.

  Repository Content:
  {{{repoContent}}}
  `,
});

const identifyBugsFlow = ai.defineFlow(
  {
    name: 'identifyBugsFlow',
    inputSchema: IdentifyBugsInputSchema,
    outputSchema: IdentifyBugsOutputSchema,
  },
  async (input) => {
    const { output } = await identifyBugsPrompt(input);
    return output!;
  }
);

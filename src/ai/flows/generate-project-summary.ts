'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a project summary using an LLM.
 *
 * - generateProjectSummary - A function that generates a project summary based on repository analysis.
 * - GenerateProjectSummaryInput - The input type for the generateProjectSummary function.
 * - GenerateProjectSummaryOutput - The return type for the generateProjectSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProjectSummaryInputSchema = z.object({
  techStack: z.string().describe('The tech stack used in the repository.'),
  complexityLevel: z
    .string()
    .describe('The complexity level of the repository.'),
  potentialImprovements: z
    .string()
    .describe('Potential improvements for the repository.'),
  codeExplanation: z.string().describe('An explanation of what the code does.'),
});
export type GenerateProjectSummaryInput = z.infer<typeof GenerateProjectSummaryInputSchema>;

const GenerateProjectSummaryOutputSchema = z.object({
  projectSummary: z.string().describe('A summary of the project.'),
});
export type GenerateProjectSummaryOutput = z.infer<typeof GenerateProjectSummaryOutputSchema>;

export async function generateProjectSummary(
  input: GenerateProjectSummaryInput
): Promise<GenerateProjectSummaryOutput> {
  return generateProjectSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProjectSummaryPrompt',
  input: {schema: GenerateProjectSummaryInputSchema},
  output: {schema: GenerateProjectSummaryOutputSchema},
  prompt: `You are an expert in summarizing software projects.

  Based on the following information, generate a concise project summary.
  Start with a high-level overview based on the code explanation, then incorporate the other details.

  Code Explanation: {{{codeExplanation}}}
  Tech Stack: {{{techStack}}}
  Complexity Level: {{{complexityLevel}}}
  Potential Improvements: {{{potentialImprovements}}}

  Project Summary:`, // Provide clear and concise reports for easy understanding.
});

const generateProjectSummaryFlow = ai.defineFlow(
  {
    name: 'generateProjectSummaryFlow',
    inputSchema: GenerateProjectSummaryInputSchema,
    outputSchema: GenerateProjectSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

'use server';

/**
 * @fileOverview This file defines a Genkit flow for assessing the complexity level of a code repository.
 *
 * It exports:
 * - `assessComplexityLevel`: An async function that takes a repository's content as input and returns its assessed complexity level.
 * - `AssessComplexityLevelInput`: The input type for the `assessComplexityLevel` function.
 * - `AssessComplexityLevelOutput`: The output type for the `assessComplexityLevel` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessComplexityLevelInputSchema = z.object({
  repoContent: z.string().describe('The content of the repository to analyze.'),
});
export type AssessComplexityLevelInput = z.infer<
  typeof AssessComplexityLevelInputSchema
>;

const AssessComplexityLevelOutputSchema = z.object({
  complexityLevel: z
    .string()
    .describe(
      'The assessed complexity level of the repository (e.g., Low, Medium, High).' // Example values
    ),
  justification: z
    .string()
    .describe(
      'A brief explanation of why the repository was assigned the given complexity level.'
    ),
});
export type AssessComplexityLevelOutput = z.infer<
  typeof AssessComplexityLevelOutputSchema
>;

export async function assessComplexityLevel(
  input: AssessComplexityLevelInput
): Promise<AssessComplexityLevelOutput> {
  return assessComplexityLevelFlow(input);
}

const assessComplexityLevelPrompt = ai.definePrompt({
  name: 'assessComplexityLevelPrompt',
  input: {schema: AssessComplexityLevelInputSchema},
  output: {schema: AssessComplexityLevelOutputSchema},
  prompt: `You are an expert software engineer tasked with assessing the complexity of code repositories.

  Based on the provided repository content, determine the overall complexity level (Low, Medium, or High).
  Consider factors such as code structure, use of advanced language features, amount of comments, and overall code readability.

  Provide a brief justification for your assessment.

  Repository Content:
  {{repoContent}}
  `,
});

const assessComplexityLevelFlow = ai.defineFlow(
  {
    name: 'assessComplexityLevelFlow',
    inputSchema: AssessComplexityLevelInputSchema,
    outputSchema: AssessComplexityLevelOutputSchema,
  },
  async input => {
    const {output} = await assessComplexityLevelPrompt(input);
    return output!;
  }
);

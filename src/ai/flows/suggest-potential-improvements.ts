'use server';

/**
 * @fileOverview Suggests potential improvements for a given repository using an LLM.
 *
 * - suggestPotentialImprovements - A function that suggests improvements for a repository.
 * - SuggestPotentialImprovementsInput - The input type for the suggestPotentialImprovements function.
 * - SuggestPotentialImprovementsOutput - The return type for the suggestPotentialImprovements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestPotentialImprovementsInputSchema = z.object({
  repoSummary: z
    .string()
    .describe('A summary of the repository, including its purpose and functionality.'),
  techStack: z.string().describe('The tech stack used in the repository.'),
  complexityLevel: z.string().describe('The complexity level of the repository.'),
});
export type SuggestPotentialImprovementsInput = z.infer<
  typeof SuggestPotentialImprovementsInputSchema
>;

const SuggestPotentialImprovementsOutputSchema = z.object({
  potentialImprovements: z
    .string()
    .describe('A list of potential improvements for the repository.'),
});
export type SuggestPotentialImprovementsOutput = z.infer<
  typeof SuggestPotentialImprovementsOutputSchema
>;

export async function suggestPotentialImprovements(
  input: SuggestPotentialImprovementsInput
): Promise<SuggestPotentialImprovementsOutput> {
  return suggestPotentialImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestPotentialImprovementsPrompt',
  input: {schema: SuggestPotentialImprovementsInputSchema},
  output: {schema: SuggestPotentialImprovementsOutputSchema},
  prompt: `You are an expert software engineer specializing in identifying potential improvements for software repositories.

  Based on the following repository summary, tech stack, and complexity level, suggest a list of potential improvements for the repository.
  Focus on high-level architectural suggestions, code readability, and logic improvements. Do not suggest purely stylistic or syntactical changes, such as adding or removing brackets or braces.

  Repository Summary: {{{repoSummary}}}
  Tech Stack: {{{techStack}}}
  Complexity Level: {{{complexityLevel}}}

  Potential Improvements:`,
});

const suggestPotentialImprovementsFlow = ai.defineFlow(
  {
    name: 'suggestPotentialImprovementsFlow',
    inputSchema: SuggestPotentialImprovementsInputSchema,
    outputSchema: SuggestPotentialImprovementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

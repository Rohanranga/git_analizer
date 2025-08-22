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
  repoContent: z.string().describe('The full content of the repository.'),
  techStack: z.string().describe('The tech stack used in the repository.'),
  complexityLevel: z.string().describe('The complexity level of the repository.'),
});
export type SuggestPotentialImprovementsInput = z.infer<
  typeof SuggestPotentialImprovementsInputSchema
>;

const ImprovementSuggestionSchema = z.object({
    title: z.string().describe('A short, descriptive title for the improvement suggestion.'),
    explanation: z.string().describe('A detailed explanation of why this improvement is needed and what it does. Use markdown for formatting.'),
    currentCode: z.string().describe('The block of existing code that should be replaced. Use markdown for code blocks.'),
    suggestedCode: z.string().describe('A block of code showing the suggested implementation. Use markdown for code blocks.'),
});

const SuggestPotentialImprovementsOutputSchema = z.object({
  improvements: z.array(ImprovementSuggestionSchema).describe('A list of potential improvements for the repository, including code suggestions and explanations.'),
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

  Based on the provided repository content, tech stack, and complexity level, provide a list of actionable improvement suggestions.
  For each suggestion, include a clear title, a detailed explanation of the improvement, the existing code snippet that should be changed, and a concrete code snippet demonstrating the improved version.
  Focus on high-level architectural suggestions, code readability, performance, and security. Do not suggest purely stylistic or syntactical changes, such as adding or removing brackets or braces.

  Tech Stack: {{{techStack}}}
  Complexity Level: {{{complexityLevel}}}

  Repository Content:
  \`\`\`
  {{{repoContent}}}
  \`\`\`
  `,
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

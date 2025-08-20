'use server';

/**
 * @fileOverview This file defines a Genkit flow to identify the tech stack used in a repository.
 *
 * - identifyTechStack - A function that takes repository content as input and returns the identified tech stack.
 * - IdentifyTechStackInput - The input type for the identifyTechStack function.
 * - IdentifyTechStackOutput - The return type for the identifyTechStack function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyTechStackInputSchema = z.object({
  repoContent: z
    .string()
    .describe('The content of the repository as a string.'),
});
export type IdentifyTechStackInput = z.infer<typeof IdentifyTechStackInputSchema>;

const IdentifyTechStackOutputSchema = z.object({
  techStack: z.string().describe('The identified tech stack used in the repository.'),
});
export type IdentifyTechStackOutput = z.infer<typeof IdentifyTechStackOutputSchema>;

export async function identifyTechStack(input: IdentifyTechStackInput): Promise<IdentifyTechStackOutput> {
  return identifyTechStackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyTechStackPrompt',
  input: {schema: IdentifyTechStackInputSchema},
  output: {schema: IdentifyTechStackOutputSchema},
  prompt: `You are an expert software architect. Analyze the following repository content and identify the tech stack used. Be as comprehensive as possible.\n\nRepository Content: {{{repoContent}}}`,
});

const identifyTechStackFlow = ai.defineFlow(
  {
    name: 'identifyTechStackFlow',
    inputSchema: IdentifyTechStackInputSchema,
    outputSchema: IdentifyTechStackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

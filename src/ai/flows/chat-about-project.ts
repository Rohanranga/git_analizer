'use server';

/**
 * @fileOverview This file defines a Genkit flow for chatting about a software project.
 *
 * It exports:
 * - `chatAboutProject`: An async function that takes project context and a question, and returns an answer.
 * - `ChatAboutProjectInput`: The input type for the `chatAboutProject` function.
 * - `ChatAboutProjectOutput`: The output type for the `chatAboutProject` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatAboutProjectInputSchema = z.object({
  projectSummary: z.string().describe('The summary of the project.'),
  techStack: z.string().describe('The tech stack of the project.'),
  complexity: z.string().describe('The complexity level of the project.'),
  repoContent: z.string().describe('The content of the repository to chat about.'),
  question: z.string().describe("The user's question about the project."),
});
export type ChatAboutProjectInput = z.infer<typeof ChatAboutProjectInputSchema>;

const ChatAboutProjectOutputSchema = z.object({
  answer: z
    .string()
    .describe(
      "A helpful and detailed answer to the user's question about the project. Use markdown for formatting."
    ),
});
export type ChatAboutProjectOutput = z.infer<typeof ChatAboutProjectOutputSchema>;

export async function chatAboutProject(
  input: ChatAboutProjectInput
): Promise<ChatAboutProjectOutput> {
  return chatAboutProjectFlow(input);
}

const chatAboutProjectPrompt = ai.definePrompt({
  name: 'chatAboutProjectPrompt',
  input: {schema: ChatAboutProjectInputSchema},
  output: {schema: ChatAboutProjectOutputSchema},
  prompt: `You are a helpful and friendly project manager and software architect. Your goal is to answer high-level questions about the provided software project.
  Use the provided project summary, tech stack, and complexity as your primary context. Refer to the repository content for specific details if necessary.
  Be clear, concise, and provide examples when helpful. Use markdown for formatting your response.

  Here is the project context:
  Project Summary: {{{projectSummary}}}
  Tech Stack: {{{techStack}}}
  Complexity: {{{complexity}}}

  Here is the full repository content for deeper analysis if needed:
  \`\`\`
  {{{repoContent}}}
  \`\`\`

  Here is the user's question:
  "{{{question}}}"
  `,
});

const chatAboutProjectFlow = ai.defineFlow(
  {
    name: 'chatAboutProjectFlow',
    inputSchema: ChatAboutProjectInputSchema,
    outputSchema: ChatAboutProjectOutputSchema,
  },
  async input => {
    const {output} = await chatAboutProjectPrompt(input);
    return output!;
  }
);

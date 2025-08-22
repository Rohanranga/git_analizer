'use server';

/**
 * @fileOverview This file defines a Genkit flow for chatting about code.
 *
 * It exports:
 * - `chatWithCode`: An async function that takes repository content and a question, and returns an answer.
 * - `ChatWithCodeInput`: The input type for the `chatWithCode` function.
 * - `ChatWithCodeOutput`: The output type for the `chatWithCode` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatWithCodeInputSchema = z.object({
  repoContent: z.string().describe('The content of the repository to chat about.'),
  question: z.string().describe('The user\'s question about the code.'),
});
export type ChatWithCodeInput = z.infer<typeof ChatWithCodeInputSchema>;

const ChatWithCodeOutputSchema = z.object({
  answer: z
    .string()
    .describe(
      'A helpful and detailed answer to the user\'s question about the code. Use markdown for formatting.'
    ),
});
export type ChatWithCodeOutput = z.infer<typeof ChatWithCodeOutputSchema>;

export async function chatWithCode(
  input: ChatWithCodeInput
): Promise<ChatWithCodeOutput> {
  return chatWithCodeFlow(input);
}

const chatWithCodePrompt = ai.definePrompt({
  name: 'chatWithCodePrompt',
  input: {schema: ChatWithCodeInputSchema},
  output: {schema: ChatWithCodeOutputSchema},
  prompt: `You are a helpful and friendly coding assistant. Your goal is to answer questions about the provided code repository.
  Be clear, concise, and provide code examples when helpful. Use markdown for formatting your response.

  Here is the repository content:
  \`\`\`
  {{{repoContent}}}
  \`\`\`

  Here is the user's question:
  "{{{question}}}"
  `,
});

const chatWithCodeFlow = ai.defineFlow(
  {
    name: 'chatWithCodeFlow',
    inputSchema: ChatWithCodeInputSchema,
    outputSchema: ChatWithCodeOutputSchema,
  },
  async input => {
    const {output} = await chatWithCodePrompt(input);
    return output!;
  }
);

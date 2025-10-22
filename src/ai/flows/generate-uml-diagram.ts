'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a UML Class diagram from repository content.
 *
 * It exports:
 * - `generateUmlDiagram`: An async function that takes repository content and returns a Mermaid-syntax UML diagram.
 * - `GenerateUmlDiagramInput`: The input type for the `generateUmlDiagram` function.
 * - `GenerateUmlDiagramOutput`: The output type for the `generateUmlDiagram` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateUmlDiagramInputSchema = z.object({
  repoContent: z
    .string()
    .describe('The content of the repository to analyze.'),
});
export type GenerateUmlDiagramInput = z.infer<
  typeof GenerateUmlDiagramInputSchema
>;

const GenerateUmlDiagramOutputSchema = z.object({
  umlDiagram: z
    .string()
    .describe(
      'A UML class diagram in Mermaid syntax representing the code structure.'
    ),
});
export type GenerateUmlDiagramOutput = z.infer<
  typeof GenerateUmlDiagramOutputSchema
>;

export async function generateUmlDiagram(
  input: GenerateUmlDiagramInput
): Promise<GenerateUmlDiagramOutput> {
  return generateUmlDiagramFlow(input);
}

const generateUmlDiagramPrompt = ai.definePrompt({
  name: 'generateUmlDiagramPrompt',
  input: {schema: GenerateUmlDiagramInputSchema},
  output: {schema: GenerateUmlDiagramOutputSchema},
  prompt: `You are an expert software architect who specializes in creating UML diagrams.

  Based on the provided repository content, generate a UML class diagram using Mermaid syntax.
  Focus on the main components, classes, and their relationships.
  The diagram should provide a clear and concise overview of the code's architecture.

  CRITICAL: Ensure all text containing special characters is enclosed in double quotes.

  Do not include the \`\`\`mermaid ... \`\`\` wrapper in your response, just the raw Mermaid syntax.

  Repository Content:
  {{{repoContent}}}
  `,
});

const generateUmlDiagramFlow = ai.defineFlow(
  {
    name: 'generateUmlDiagramFlow',
    inputSchema: GenerateUmlDiagramInputSchema,
    outputSchema: GenerateUmlDiagramOutputSchema,
  },
  async input => {
    const {output} = await generateUmlDiagramPrompt(input);
    return output!;
  }
);

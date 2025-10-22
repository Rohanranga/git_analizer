'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating an Architecture diagram from repository content.
 *
 * It exports:
 * - `generateArchitectureDiagram`: An async function that takes repository content and returns a Mermaid-syntax diagram.
 * - `GenerateArchitectureDiagramInput`: The input type for the `generateArchitectureDiagram` function.
 * - `GenerateArchitectureDiagramOutput`: The output type for the `generateArchitectureDiagram` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateArchitectureDiagramInputSchema = z.object({
  repoContent: z
    .string()
    .describe('The content of the repository to analyze.'),
});
export type GenerateArchitectureDiagramInput = z.infer<
  typeof GenerateArchitectureDiagramInputSchema
>;

const GenerateArchitectureDiagramOutputSchema = z.object({
  architectureDiagram: z
    .string()
    .describe(
      'A high-level architecture diagram in Mermaid syntax representing the code structure.'
    ),
});
export type GenerateArchitectureDiagramOutput = z.infer<
  typeof GenerateArchitectureDiagramOutputSchema
>;

export async function generateArchitectureDiagram(
  input: GenerateArchitectureDiagramInput
): Promise<GenerateArchitectureDiagramOutput> {
  return generateArchitectureDiagramFlow(input);
}

const generateArchitectureDiagramPrompt = ai.definePrompt({
  name: 'generateArchitectureDiagramPrompt',
  input: {schema: GenerateArchitectureDiagramInputSchema},
  output: {schema: GenerateArchitectureDiagramOutputSchema},
  prompt: `You are an expert software architect who specializes in creating high-level architecture diagrams.

  Based on the provided repository content, generate a high-level architecture diagram using Mermaid's graph syntax (graph TD).
  Focus on the main services, data flow, and key components (e.g., UI, API, Database, Authentication).
  The diagram should provide a clear and concise overview of the application's architecture.

  CRITICAL: Ensure all node text containing special characters (like parentheses, brackets, etc.) is enclosed in double quotes. For example: A["UI (Next.js)"] --> B["API Service"].

  Do not include the \`\`\`mermaid ... \`\`\` wrapper in your response, just the raw Mermaid syntax.

  Repository Content:
  {{{repoContent}}}
  `,
});

const generateArchitectureDiagramFlow = ai.defineFlow(
  {
    name: 'generateArchitectureDiagramFlow',
    inputSchema: GenerateArchitectureDiagramInputSchema,
    outputSchema: GenerateArchitectureDiagramOutputSchema,
  },
  async input => {
    const {output} = await generateArchitectureDiagramPrompt(input);
    return output!;
  }
);

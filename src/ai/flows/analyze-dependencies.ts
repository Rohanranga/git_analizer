'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing the dependencies in a package.json file.
 *
 * It exports:
 * - `analyzeDependencies`: An async function that takes repository content and returns a list of dependencies with their status.
 * - `AnalyzeDependenciesInput`: The input type for the `analyzeDependencies` function.
 * - `AnalyzeDependenciesOutput`: The output type for the `analyzeDependencies` function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeDependenciesInputSchema = z.object({
  repoContent: z.string().describe('The content of the repository to analyze, containing a package.json file.'),
});
export type AnalyzeDependenciesInput = z.infer<typeof AnalyzeDependenciesInputSchema>;

export const DependencySchema = z.object({
    name: z.string().describe('The name of the dependency package.'),
    currentVersion: z.string().describe('The current version of the dependency specified in the project.'),
    latestVersion: z.string().describe('The latest available version of the dependency.'),
    status: z.enum(['Up to date', 'Outdated']).describe('The status of the dependency.'),
});
export type Dependency = z.infer<typeof DependencySchema>;

const AnalyzeDependenciesOutputSchema = z.object({
    dependencies: z.array(DependencySchema).describe('A list of project dependencies and their version status.'),
});
export type AnalyzeDependenciesOutput = z.infer<typeof AnalyzeDependenciesOutputSchema>;

export async function analyzeDependencies(
  input: AnalyzeDependenciesInput
): Promise<AnalyzeDependenciesOutput> {
  return analyzeDependenciesFlow(input);
}

const analyzeDependenciesPrompt = ai.definePrompt({
  name: 'analyzeDependenciesPrompt',
  input: { schema: AnalyzeDependenciesInputSchema },
  output: { schema: AnalyzeDependenciesOutputSchema },
  prompt: `You are a software dependency analysis expert.

  Your task is to analyze the provided 'package.json' content from a repository.
  For each dependency and devDependency, identify its name, the current version specified in the file, and determine its latest stable version from public registries.
  Then, compare the current version with the latest version to determine if it is 'Up to date' or 'Outdated'. Ignore any version prefixes like '^' or '~'.
  
  Do not analyze dependencies from other file types. If no package.json is present, return an empty array.

  Repository Content:
  {{{repoContent}}}
  `,
});

const analyzeDependenciesFlow = ai.defineFlow(
  {
    name: 'analyzeDependenciesFlow',
    inputSchema: AnalyzeDependenciesInputSchema,
    outputSchema: AnalyzeDependenciesOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeDependenciesPrompt(input);
    return output!;
  }
);

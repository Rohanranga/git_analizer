
'use server';

import { identifyTechStack } from '@/ai/flows/identify-tech-stack';
import { assessComplexityLevel } from '@/ai/flows/assess-complexity-level';
import { suggestPotentialImprovements } from '@/ai/flows/suggest-potential-improvements';
import { generateProjectSummary } from '@/ai/flows/generate-project-summary';
import { generateUmlDiagram } from '@/ai/flows/generate-uml-diagram';

export interface AnalysisState {
  projectSummary: string;
  techStack: string[];
  complexity: {
    level: string;
    justification: string;
  };
  improvements: string[];
  umlDiagram: string;
}

export async function analyzeRepositoryAction(repoContent: string): Promise<AnalysisState> {
  if (!repoContent || repoContent.length < 100) {
    throw new Error('Please provide at least 100 characters of code or description.');
  }

  try {
    const [techStackResult, complexityResult, umlResult] = await Promise.all([
      identifyTechStack({ repoContent }),
      assessComplexityLevel({ repoContent }),
      generateUmlDiagram({ repoContent }),
    ]);

    const tempSummary = `A software project. Key files seem to be: ${repoContent.substring(0, 200)}...`;

    const improvementsResult = await suggestPotentialImprovements({
      repoSummary: tempSummary,
      techStack: techStackResult.techStack,
      complexityLevel: complexityResult.complexityLevel,
    });

    const summaryResult = await generateProjectSummary({
      repoDescription: tempSummary,
      techStack: techStackResult.techStack,
      complexityLevel: complexityResult.complexityLevel,
      potentialImprovements: improvementsResult.potentialImprovements,
    });

    const techStack = techStackResult.techStack.split(/, |,/g).map(t => t.trim()).filter(Boolean);
    const improvements = improvementsResult.potentialImprovements.split('\n').map(i => i.replace(/^- /, '').trim()).filter(Boolean);

    return {
      projectSummary: summaryResult.projectSummary,
      techStack,
      complexity: {
        level: complexityResult.complexityLevel,
        justification: complexityResult.justification,
      },
      improvements,
      umlDiagram: umlResult.umlDiagram,
    };
  } catch (error) {
    console.error(error);
    throw new Error('Failed to analyze repository. The AI model may be overloaded. Please try again later.');
  }
}

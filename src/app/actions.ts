
'use server';

import { identifyTechStack } from '@/ai/flows/identify-tech-stack';
import { assessComplexityLevel } from '@/ai/flows/assess-complexity-level';
import { suggestPotentialImprovements } from '@/ai/flows/suggest-potential-improvements';
import { generateProjectSummary } from '@/ai/flows/generate-project-summary';
import { generateUmlDiagram } from '@/ai/flows/generate-uml-diagram';
import { explainCode } from '@/ai/flows/explain-code';
import { getRepoContent } from '@/services/github';

export interface AnalysisState {
  originalCode: string;
  projectSummary: string;
  techStack: string[];
  complexity: {
    level: string;
    justification: string;
  };
  improvements: string[];
  umlDiagram: string;
  codeExplanation: string;
}

export async function analyzeRepositoryAction(repoContentOrUrl: string, inputType: 'file' | 'url'): Promise<AnalysisState> {
  let repoContent: string;

  if (inputType === 'url') {
    try {
      repoContent = await getRepoContent(repoContentOrUrl);
    } catch (error: any) {
      console.error('GitHub fetch error:', error);
      // Pass the specific error message from the service to the client
      throw new Error(error.message || "Failed to fetch repository from URL. Please ensure it's a valid public repository URL.");
    }
  } else {
    repoContent = repoContentOrUrl;
  }
  
  if (!repoContent || repoContent.length < 100) {
    throw new Error('Please provide a repository with at least 100 characters of code, or the provided repository may be empty or unsupported.');
  }

  try {
    const [techStackResult, complexityResult, umlResult, explanationResult] = await Promise.all([
      identifyTechStack({ repoContent }),
      assessComplexityLevel({ repoContent }),
      generateUmlDiagram({ repoContent }),
      explainCode({ repoContent }),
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
      originalCode: repoContent,
      projectSummary: summaryResult.projectSummary,
      techStack,
      complexity: {
        level: complexityResult.complexityLevel,
        justification: complexityResult.justification,
      },
      improvements,
      umlDiagram: umlResult.umlDiagram,
      codeExplanation: explanationResult.explanation,
    };
  } catch (error) {
    console.error(error);
    throw new Error('Failed to analyze repository. The AI model may be overloaded or the repository content might be too large. Please try again later.');
  }
}

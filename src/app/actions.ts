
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

  try {
    if (inputType === 'url') {
      repoContent = await getRepoContent(repoContentOrUrl);
    } else {
      repoContent = repoContentOrUrl;
    }
    
    if (!repoContent || repoContent.length < 100) {
      throw new Error('Please provide a repository with at least 100 characters of code, or the provided repository may be empty or unsupported.');
    }
  } catch (error: any) {
    console.error('Content fetch error:', error);
    // Re-throw the specific error message from the service to the client
    throw new Error(error.message || "Failed to fetch content. Please check the URL or file.");
  }
  
  try {
    // Step 1: Run initial, independent analyses
    const [techStackResult, complexityResult, umlResult, explanationResult] = await Promise.all([
      identifyTechStack({ repoContent }),
      assessComplexityLevel({ repoContent }),
      generateUmlDiagram({ repoContent }),
      explainCode({ repoContent }),
    ]);

    // Create a temporary summary based on file names for the next step.
    const tempSummary = `A software project. Key files seem to be: ${repoContent.substring(0, 500)}...`;
    
    // Step 2: Use initial results to inform improvement suggestions
    const improvementsResult = await suggestPotentialImprovements({
      repoSummary: tempSummary,
      techStack: techStackResult.techStack,
      complexityLevel: complexityResult.complexityLevel,
    });
    
    // Step 3: Generate the final summary using all previous information
    const summaryResult = await generateProjectSummary({
      repoDescription: tempSummary,
      techStack: techStackResult.techStack,
      complexityLevel: complexityResult.complexityLevel,
      potentialImprovements: improvementsResult.potentialImprovements,
    });

    // Format results for the UI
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
  } catch (error: any) {
    console.error('AI Analysis Error:', error);
    throw new Error('Failed to analyze the repository. The AI model may be overloaded or the content might be too complex. Please try again later.');
  }
}

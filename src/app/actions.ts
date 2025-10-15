'use server';

import { identifyTechStack } from '@/ai/flows/identify-tech-stack';
import { assessComplexityLevel } from '@/ai/flows/assess-complexity-level';
import { suggestPotentialImprovements } from '@/ai/flows/suggest-potential-improvements';
import { generateProjectSummary } from '@/ai/flows/generate-project-summary';
import { generateUmlDiagram } from '@/ai/flows/generate-uml-diagram';
import { explainCode } from '@/ai/flows/explain-code';
import { chatWithCode, ChatWithCodeOutput } from '@/ai/flows/chat-with-code';
import { chatAboutProject, ChatAboutProjectOutput } from '@/ai/flows/chat-about-project';
import { getRepoContent } from '@/services/github';
import { generateArchitectureDiagram } from '@/ai/flows/generate-architecture-diagram';
import { analyzeDependencies, type Dependency } from '@/ai/flows/analyze-dependencies';
import { identifyBugs, type Bug } from '@/ai/flows/identify-bugs';

export interface ImprovementSuggestion {
  title: string;
  explanation: string;
  currentCode: string;
  suggestedCode: string;
}

export interface AnalysisState {
  originalCode: string;
  projectSummary: string;
  techStack: string[];
  complexity: {
    level: string;
    justification: string;
  };
  improvements: ImprovementSuggestion[];
  umlDiagram: string;
  architectureDiagram: string;
  codeExplanation: string;
  dependencies: Dependency[];
  bugs: Bug[];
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
    const [
      techStackResult,
      complexityResult,
      umlResult,
      architectureResult,
      explanationResult,
      dependenciesResult,
      bugsResult,
    ] = await Promise.all([
      identifyTechStack({ repoContent }),
      assessComplexityLevel({ repoContent }),
      generateUmlDiagram({ repoContent }),
      generateArchitectureDiagram({ repoContent }),
      explainCode({ repoContent }),
      analyzeDependencies({ repoContent }),
      identifyBugs({ repoContent }),
    ]);

    const improvementsResult = await suggestPotentialImprovements({
      repoContent,
      techStack: techStackResult.techStack,
      complexityLevel: complexityResult.complexityLevel,
    });
    
    const summaryResult = await generateProjectSummary({
      techStack: techStackResult.techStack,
      complexityLevel: complexityResult.complexityLevel,
      potentialImprovements: improvementsResult.improvements.map(i => i.title).join(', '),
      codeExplanation: explanationResult.explanation,
    });

    // Format results for the UI
    const techStack = techStackResult.techStack.split(/, |,/g).map(t => t.trim()).filter(Boolean);

    return {
      originalCode: repoContent,
      projectSummary: summaryResult.projectSummary,
      techStack,
      complexity: {
        level: complexityResult.complexityLevel,
        justification: complexityResult.justification,
      },
      improvements: improvementsResult.improvements,
      umlDiagram: umlResult.umlDiagram,
      architectureDiagram: architectureResult.architectureDiagram,
      codeExplanation: explanationResult.explanation,
      dependencies: dependenciesResult.dependencies,
      bugs: bugsResult.bugs,
    };
  } catch (error: any) {
    console.error('AI Analysis Error:', error);
    throw new Error('Failed to analyze the repository. The AI model may be overloaded or the content might be too complex. Please try again later.');
  }
}

export async function chatWithCodeAction(repoContent: string, question: string): Promise<ChatWithCodeOutput> {
    try {
        const result = await chatWithCode({ repoContent, question });
        return result;
    } catch (error: any) {
        console.error('Chat Error:', error);
        throw new Error('Failed to get a response from the chat assistant. Please try again.');
    }
}


export async function chatAboutProjectAction(
    repoContent: string,
    projectSummary: string,
    techStack: string,
    complexity: string,
    question: string
  ): Promise<ChatAboutProjectOutput> {
    try {
      const result = await chatAboutProject({
        repoContent,
        projectSummary,
        techStack,
        complexity,
        question,
      });
      return result;
    } catch (error: any) {
      console.error('Project Chat Error:', error);
      throw new Error('Failed to get a response from the chat assistant. Please try again.');
    }
  }

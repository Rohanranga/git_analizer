import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bot, BrainCircuit, Code, Lightbulb, Package, AlertCircle, FileCode, BotMessageSquare, Share2 } from "lucide-react";
import type { AnalysisState } from "@/app/actions";
import { UmlDiagram } from "./uml-diagram";
import { Progress } from "./ui/progress";
import { useEffect, useState } from "react";
import { Chatbox } from "./chatbox";

interface AnalysisResultsProps {
  analysis: AnalysisState | null;
  isLoading: boolean;
  error: string | null;
}

const CodeBlock = ({ children }: { children: React.ReactNode }) => (
    <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-code">
        <code>{children}</code>
    </pre>
);

const MarkdownBlock = ({ content }: { content: string }) => {
    const htmlContent = content
      .replace(/```(\w+)?\n([\s\S]*?)\n```/g, (_match, _lang, code) => `<pre class="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-code"><code>${code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="font-code bg-muted px-1 py-0.5 rounded text-sm">$1</code>')
      .split('\n').map(line => line.trim()).filter(line => line.length > 0)
      .map(line => {
        if (line.startsWith('- ')) {
            return `<ul><li>${line.substring(2)}</li></ul>`;
        }
        if (line.match(/^\d+\.\s/)) {
            return `<ol><li>${line.replace(/^\d+\.\s/, '')}</li></ol>`;
        }
        if (line.startsWith('<pre') || line.startsWith('</pre')) {
          return line;
        }
        return `<p>${line}</p>`;
      }).join('')
      .replace(/<\/ul><ul>/g, '')
      .replace(/<\/ol><ol>/g, '');

    return <div className="prose prose-sm dark:prose-invert max-w-none space-y-4" dangerouslySetInnerHTML={{ __html: htmlContent }} />;
};


export function AnalysisResults({ analysis, isLoading, error }: AnalysisResultsProps) {
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive" className="h-fit">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Analysis Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!analysis) {
    return (
      <Card className="flex flex-col items-center justify-center h-full min-h-[500px] text-center p-8 border-dashed bg-muted/50">
        <div className="flex flex-col items-center justify-center">
            <BotMessageSquare className="h-16 w-16 text-primary mb-4 animate-pulse" />
            <h3 className="text-xl font-semibold font-headline text-muted-foreground">Awaiting Analysis</h3>
            <p className="text-muted-foreground mt-2 max-w-sm">
            Your code insights will appear here once the analysis is complete.
            </p>
        </div>
      </Card>
    );
  }
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline text-2xl">
            <BrainCircuit className="text-primary" />
            Project Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/90 leading-relaxed">{analysis.projectSummary}</p>
        </CardContent>
      </Card>
      
      {analysis.umlDiagram && <UmlDiagram diagram={analysis.umlDiagram} />}

      <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline text-2xl">
              <FileCode className="text-primary" />
              Code Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="code">
                <AccordionTrigger>View Uploaded Code</AccordionTrigger>
                <AccordionContent>
                  <CodeBlock>{analysis.originalCode}</CodeBlock>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="explanation">
                <AccordionTrigger>Logic & Function Explanation</AccordionTrigger>
                <AccordionContent>
                  <MarkdownBlock content={analysis.codeExplanation} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline text-xl">
              <Package className="text-primary" />
              Tech Stack
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {analysis.techStack.map((tech) => (
              <Badge key={tech} variant="secondary" className="text-sm">{tech}</Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline text-xl">
              <Code className="text-primary" />
              Complexity Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-start gap-2">
               <Badge
                  variant={
                      analysis.complexity.level.toLowerCase() === 'high' ? 'destructive' : 
                      analysis.complexity.level.toLowerCase() === 'medium' ? 'outline' : 'secondary'
                  }
                  className="w-fit text-sm"
              >
                  {analysis.complexity.level}
              </Badge>
              <p className="text-muted-foreground text-sm">{analysis.complexity.justification}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline text-2xl">
            <Lightbulb className="text-primary" />
            Potential Improvements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {analysis.improvements.map((improvement, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger>{improvement.title}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    <MarkdownBlock content={improvement.explanation} />
                    <MarkdownBlock content={improvement.suggestedCode} />
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Chatbox repoContent={analysis.originalCode} />

    </div>
  );
}

const loadingStages = [
    "Fetching repository content...",
    "Identifying tech stack...",
    "Analyzing code structure...",
    "Assessing complexity...",
    "Generating UML diagram...",
    "Thinking of improvements...",
    "Finalizing summary...",
];

function LoadingSkeleton() {
  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const progressInterval = setInterval(() => {
        setProgress(prev => {
            if (prev >= 95) {
                clearInterval(progressInterval);
                return 95;
            }
            return prev + 2;
        });
    }, 200);

    const stageInterval = setInterval(() => {
        setStageIndex(prev => (prev + 1) % loadingStages.length);
    }, 2000);

    return () => {
        clearInterval(progressInterval);
        clearInterval(stageInterval);
    };
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline text-2xl">
            <Bot className="text-primary animate-pulse" />
            Analyzing...
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progress} className="w-full" />
          <p className="text-center text-muted-foreground text-sm animate-pulse">
            {loadingStages[stageIndex]}
          </p>
        </CardContent>
      </Card>
      <div className="space-y-6 animate-pulse">
        <Card>
          <CardHeader><Skeleton className="h-8 w-1/2 rounded-md" /></CardHeader>
          <CardContent><Skeleton className="w-full h-[300px] rounded-md" /></CardContent>
        </Card>
        <Card>
          <CardHeader><Skeleton className="h-8 w-1/2 rounded-md" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader><Skeleton className="h-6 w-1/3 rounded-md" /></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-20 rounded-md" />
              <Skeleton className="h-6 w-24 rounded-md" />
              <Skeleton className="h-6 w-16 rounded-md" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><Skeleton className="h-6 w-1/3 rounded-md" /></CardHeader>
            <CardContent><Skeleton className="h-8 w-full rounded-md" /></CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader><Skeleton className="h-8 w-1/2 rounded-md" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

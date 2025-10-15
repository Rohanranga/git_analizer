'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Bot,
  BrainCircuit,
  Code,
  Lightbulb,
  Package,
  AlertCircle,
  FileCode,
  BotMessageSquare,
  Copy,
  FileJson,
  RefreshCw,
  MessageSquare,
  HelpCircle,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import type { AnalysisState } from '@/app/actions';
import { UmlDiagram } from './uml-diagram';
import { Progress } from './ui/progress';
import { useEffect, useState } from 'react';
import { Chatbox } from './chatbox';
import { ArchitectureDiagram } from './architecture-diagram';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ProjectChatbox } from './project-chatbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"


const CodeBlock = ({ children, filePath, lineNumber }: { children: React.ReactNode; filePath?: string; lineNumber?: number; }) => {
  const { toast } = useToast();
  const handleCopy = () => {
    if (typeof children === 'string') {
      navigator.clipboard.writeText(children);
      toast({
        title: 'Copied to clipboard!',
        duration: 2000,
      });
    }
  };

  return (
    <div className="bg-muted rounded-lg overflow-hidden text-sm font-code relative">
      <div className="flex justify-between items-center px-4 py-1.5 text-xs bg-black/10 dark:bg-white/10 text-muted-foreground">
          <div className="flex items-center gap-1.5">
            {filePath || lineNumber ? (
              <>
                <FileJson className="size-3.5" />
                <span>{filePath}</span>
                {lineNumber && <span>:L{lineNumber}</span>}
              </>
            ) : <span>Code</span>}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="h-auto p-1"
          >
            <Copy className="size-3.5" />
            <span className="sr-only">Copy</span>
          </Button>
        </div>
      <pre className="p-4 overflow-x-auto">
        <code>{children}</code>
      </pre>
    </div>
  );
};

const MarkdownBlock = ({ content }: { content: string }) => {
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="prose prose-sm dark:prose-invert max-w-none space-y-4">
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const codeContent = part.slice(3, -3).replace(/^(.*?)\n/, '');
          return <CodeBlock key={index}>{codeContent}</CodeBlock>;
        }

        const htmlContent = part
          .trim()
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/`([^`]+)`/g, '<code class="font-code bg-muted px-1.5 py-1 rounded text-sm">$1</code>')
          .replace(/^### (.*$)/gim, '<h3>$1</h3>')
          .replace(/^## (.*$)/gim, '<h2>$1</h2>')
          .replace(/^# (.*$)/gim, '<h1>$1</h1>')
          .replace(/^\s*[-*] (.*$)/gim, '<ul><li>$1</li></ul>')
          .replace(/^\s*\d+\. (.*$)/gim, '<ol><li>$1</li></ol>')
          .replace(/<\/ul>\s*<ul>/g, '')
          .replace(/<\/ol>\s*<ol>/g, '');

        if (!htmlContent) {
          return null;
        }

        const lines = htmlContent.split('\n').filter(line => line.trim() !== '');
        const processedHtml = lines.map(line => {
          if (line.match(/<\/?(ul|ol|li|h[1-6]|strong|em|code|pre|p|div|span)/)) {
            return line;
          }
          return `<p>${line}</p>`;
        }).join('');

        return (
          <div key={index} dangerouslySetInnerHTML={{ __html: processedHtml }} />
        );
      })}
    </div>
  );
};


interface AnalysisResultsProps {
    analysis: AnalysisState | null;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
  }

export function AnalysisResults({
  analysis,
  isLoading,
  error,
  onRetry,
}: AnalysisResultsProps) {
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error && !analysis) {
    return (
        <Card className="h-fit border-destructive/50 bg-destructive/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-destructive">
            <AlertCircle className="size-6" />
            Analysis Error
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-destructive/90">{error}</p>
          <Button variant="destructive" onClick={onRetry}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry Analysis
          </Button>
        </CardContent>
      </Card>
    );
  }
  
  if (!analysis) {
    return (
      <Card className="flex flex-col items-center justify-center h-full min-h-[500px] text-center p-8 border-dashed bg-card">
        <div className="flex flex-col items-center justify-center">
          <BotMessageSquare className="h-16 w-16 text-primary mb-4" />
          <h3 className="text-xl font-bold">Awaiting Analysis</h3>
          <p className="text-muted-foreground mt-2 max-w-sm">
            Your code insights will appear here once the analysis is complete.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
       {error && (
         <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Partial Analysis</AlertTitle>
            <AlertDescription>
                An error occurred during part of the analysis: {error}. Some results may be incomplete.
            </AlertDescription>
        </Alert>
       )}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <BrainCircuit className="text-primary" />
            Project Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/90 leading-relaxed text-base">
            {analysis.projectSummary}
          </p>
        </CardContent>
      </Card>

      <Tabs defaultValue="diagrams" className="w-full">
        <TabsList className='grid w-full grid-cols-2'>
            <TabsTrigger value="diagrams">Diagrams</TabsTrigger>
            <TabsTrigger value="qa">Project Q&amp;A</TabsTrigger>
        </TabsList>
        <TabsContent value="diagrams" className="space-y-6 mt-6">
            {analysis.architectureDiagram && (
                <ArchitectureDiagram diagram={analysis.architectureDiagram} />
            )}
            {analysis.umlDiagram && <UmlDiagram diagram={analysis.umlDiagram} />}
        </TabsContent>
        <TabsContent value="qa">
            <ProjectChatbox analysis={analysis} />
        </TabsContent>
      </Tabs>
      
      {analysis.bugs && analysis.bugs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <ShieldAlert className="text-destructive" />
              Bugs & Vulnerabilities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {analysis.bugs.map((bug, index) => (
                <AccordionItem value={`bug-${index}`} key={index}>
                  <AccordionTrigger className="text-base font-medium text-left">
                    <span className="font-bold mr-2">{index + 1}.</span>{' '}
                    {bug.title}
                  </AccordionTrigger>
                  <AccordionContent>
                     <div className="space-y-4">
                        <div className="flex items-center gap-4">
                        <Badge variant={bug.severity.toLowerCase() === 'high' ? 'destructive' : bug.severity.toLowerCase() === 'medium' ? 'outline' : 'secondary'}>
                          Severity: {bug.severity}
                        </Badge>
                        <Badge variant="secondary">File: {bug.fileName}</Badge>
                        </div>
                        <MarkdownBlock content={bug.description} />
                     </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <FileCode className="text-primary" />
            Code Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="code">
              <AccordionTrigger className="text-base font-medium">
                View Uploaded Code
              </AccordionTrigger>
              <AccordionContent>
                <CodeBlock>{analysis.originalCode}</CodeBlock>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="explanation">
              <AccordionTrigger className="text-base font-medium">
                Logic &amp; Function Explanation
              </AccordionTrigger>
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
            <CardTitle className="flex items-center gap-2 text-xl">
              <Package className="text-primary" />
              Tech Stack
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {analysis.techStack.map(tech => (
              <Badge key={tech} variant="secondary" className="text-base font-medium">
                {tech}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Code className="text-primary" />
              Complexity Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-start gap-2">
              <Badge
                variant={
                  analysis.complexity.level.toLowerCase() === 'high'
                    ? 'destructive'
                    : analysis.complexity.level.toLowerCase() === 'medium'
                    ? 'outline'
                    : 'secondary'
                }
                className="text-base font-bold"
              >
                {analysis.complexity.level}
              </Badge>
              <p className="text-muted-foreground">
                {analysis.complexity.justification}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

       {analysis.dependencies && analysis.dependencies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Package className="text-primary" />
              Dependency Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Package</TableHead>
                  <TableHead>Current Version</TableHead>
                  <TableHead>Latest Version</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {analysis.dependencies.map((dep) => (
                  <TableRow key={dep.name}>
                    <TableCell className="font-medium">{dep.name}</TableCell>
                    <TableCell>{dep.currentVersion}</TableCell>
                    <TableCell>{dep.latestVersion}</TableCell>
                    <TableCell>
                      <Badge variant={dep.status === 'Up to date' ? 'secondary' : 'outline'} className="flex items-center gap-1.5 w-fit">
                        {dep.status === 'Up to date' ? <CheckCircle2 className="text-green-500" /> : <AlertTriangle className="text-amber-500" />}
                        {dep.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Lightbulb className="text-primary" />
            Potential Improvements
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analysis.improvements.length > 0 ? (
            <Accordion type="single" collapsible className="w-all">
              {analysis.improvements.map((improvement, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger className="text-base font-medium text-left">
                    <span className="font-bold mr-2">{index + 1}.</span>{' '}
                    {improvement.title}
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-6">
                      <MarkdownBlock content={improvement.explanation} />
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-muted-foreground mb-2 text-sm">
                            Current Code
                          </h4>
                          <CodeBlock>{improvement.currentCode}</CodeBlock>
                        </div>
                        <div>
                          <h4 className="font-semibold text-accent-foreground mb-2 text-sm">
                            Suggested Code
                          </h4>
                          <CodeBlock>{improvement.suggestedCode}</CodeBlock>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <p className="text-muted-foreground">No improvement suggestions at this time.</p>
          )}
        </CardContent>
      </Card>
      
      <Sheet>
        <SheetTrigger asChild>
            <Button className="fixed bottom-8 right-8 h-16 w-16 rounded-full shadow-lg" size="icon">
                <MessageSquare className="h-8 w-8" />
                <span className="sr-only">Chat with code</span>
            </Button>
        </SheetTrigger>
        <SheetContent className="w-full sm:max-w-xl md:max-w-2xl p-0">
          <Chatbox repoContent={analysis.originalCode} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

const loadingStages = [
  'Fetching repository content...',
  'Identifying tech stack...',
  'Analyzing code structure...',
  'Assessing complexity...',
  'Generating diagrams...',
  'Checking dependencies...',
  'Scanning for bugs...',
  'Thinking of improvements...',
  'Finalizing summary...',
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
          <CardTitle className="flex items-center gap-2 text-2xl">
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
          <CardHeader>
            <Skeleton className="h-8 w-1/2 rounded-md" />
          </CardHeader>
          <CardContent>
            <Skeleton className="w-full h-[300px] rounded-md" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/2 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-1/3 rounded-md" />
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-20 rounded-md" />
              <Skeleton className="h-6 w-24 rounded-md" />
              <Skeleton className="h-6 w-16 rounded-md" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-1/3 rounded-md" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-full rounded-md" />
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/2 rounded-md" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

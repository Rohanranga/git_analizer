import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bot, BrainCircuit, Code, Lightbulb, Package, AlertCircle } from "lucide-react";
import type { AnalysisState } from "@/app/actions";
import { UmlDiagram } from "./uml-diagram";

interface AnalysisResultsProps {
  analysis: AnalysisState | null;
  isLoading: boolean;
  error: string | null;
}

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
            <Bot className="h-16 w-16 text-muted-foreground mb-4" />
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
                <AccordionTrigger>Improvement Suggestion #{index + 1}</AccordionTrigger>
                <AccordionContent>
                  {improvement}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-1/2 rounded-md" />
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-4 w-3/4 rounded-md" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><Skeleton className="h-8 w-1/2 rounded-md" /></CardHeader>
        <CardContent><Skeleton className="w-full h-[300px] rounded-md" /></CardContent>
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
  );
}

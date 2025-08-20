'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { analyzeRepositoryAction, type AnalysisState } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles } from 'lucide-react';

const formSchema = z.object({
  repoContent: z.string().min(100, {
    message: "Please paste at least 100 characters of your repository's code or a detailed description.",
  }).max(20000, {
    message: "Input is too long. Please provide a summary or a key file under 20,000 characters."
  }),
});

interface AnalysisFormProps {
  setAnalysis: (analysis: AnalysisState | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  isSubmitting: boolean;
}

export function AnalysisForm({ setAnalysis, setIsLoading, setError, isSubmitting }: AnalysisFormProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      repoContent: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await analyzeRepositoryAction(values.repoContent);
      setAnalysis(result);
    } catch (e: any) {
      const errorMessage = e.message || "An unexpected error occurred.";
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="font-headline text-xl">Analyze Your Code</CardTitle>
        <CardDescription>
          Paste a file, a snippet, or a description of your GitHub repository to get started.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="repoContent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Repository Code or Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., paste contents of your main project file here..."
                      className="min-h-[300px] font-code text-xs"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Analyze Repository
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

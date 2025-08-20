'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { analyzeRepositoryAction, type AnalysisState } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles } from 'lucide-react';
import { FileUpload } from './file-upload';
import { useState } from 'react';

const formSchema = z.object({
  repoName: z.string().optional(),
  repoContent: z.string().min(1, {
    message: "Please upload a file or paste content.",
  }).max(2147483648, {
    message: "Input is too long. Please provide a summary or a key file under 2GB."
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
  const [fileName, setFileName] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      repoName: '',
      repoContent: '',
    },
  });

  const handleFileContent = (content: string, name: string) => {
    form.setValue('repoContent', content, { shouldValidate: true });
    setFileName(name);
  }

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
          Enter a repository name and upload a file to get started.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="repoName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Repository Name (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., my-awesome-project" {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="repoContent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Repository File Upload</FormLabel>
                  <FormControl>
                    <FileUpload
                      onFileRead={handleFileContent}
                      disabled={isSubmitting}
                      fileName={fileName}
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

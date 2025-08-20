'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { analyzeRepositoryAction, type AnalysisState } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles } from 'lucide-react';
import { FileUpload } from './file-upload';
import { useState } from 'react';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

const formSchema = z.object({
  inputType: z.enum(['url', 'file'], {
    required_error: 'You need to select an input type.',
  }),
  repoUrl: z.string().optional(),
  repoContent: z.string().optional(),
}).refine(data => {
  if (data.inputType === 'url') {
    return !!data.repoUrl && data.repoUrl.length > 0;
  }
  if (data.inputType === 'file') {
    return !!data.repoContent && data.repoContent.length > 0;
  }
  return false;
}, {
  message: "Please provide either a repository URL or upload a file.",
  path: ['repoUrl'], 
}).refine(data => {
    if (data.inputType === 'url' && data.repoUrl) {
        try {
            new URL(data.repoUrl);
            return true;
        } catch {
            return false;
        }
    }
    return true;
}, {
    message: "Please enter a valid URL.",
    path: ['repoUrl'],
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
      inputType: 'url',
      repoUrl: '',
      repoContent: '',
    },
  });

  const inputType = form.watch('inputType');

  const handleFileContent = (content: string, name: string) => {
    form.setValue('repoContent', content, { shouldValidate: true });
    setFileName(name);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    const contentToAnalyze = values.inputType === 'file' ? values.repoContent : values.repoUrl;

    if (!contentToAnalyze) {
        setError("No content to analyze.");
        setIsLoading(false);
        return;
    }
    
    // The AI currently can't clone repos. We'll add this feature later.
    // For now, we tell the user we can only analyze uploaded files.
    if (values.inputType === 'url') {
      const errorMessage = "Sorry, repository URL analysis is not yet implemented. Please upload a file instead.";
       setError(errorMessage);
       toast({
         variant: "destructive",
         title: "Feature Not Available",
         description: errorMessage,
       });
       setIsLoading(false);
       return;
    }

    try {
      const result = await analyzeRepositoryAction(contentToAnalyze);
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
          Provide a repository URL or upload a file to get started.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="inputType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Input Method</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-4"
                      disabled={isSubmitting}
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="url" />
                        </FormControl>
                        <FormLabel className="font-normal">Repository URL</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="file" />
                        </FormControl>
                        <FormLabel className="font-normal">File Upload</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {inputType === 'url' && (
              <FormField
                control={form.control}
                name="repoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Repository URL</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., https://github.com/firebase/studio" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormDescription>
                      URL analysis is not yet implemented. Please use file upload.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            {inputType === 'file' && (
              <FormField
                control={form.control}
                name="repoContent"
                render={() => (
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
            )}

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

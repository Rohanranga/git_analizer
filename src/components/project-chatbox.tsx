'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { chatAboutProjectAction, type AnalysisState } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, Loader2, Send, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

interface ProjectChatboxProps {
  analysis: AnalysisState;
}

const formSchema = z.object({
  question: z.string().min(1, 'Please enter a question.'),
});

const MarkdownBlock = ({ content }: { content: string }) => {
    const htmlContent = content
      .replace(/```(.*?)\n([\s\S]*?)```/g, (_match, _lang, code) => `<pre class="bg-muted p-4 rounded-lg overflow-x-auto font-code text-sm"><code>${code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="font-code bg-muted px-1.5 py-1 rounded text-sm">$1</code>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^\* (.*$)/gim, '<ul><li>$1</li></ul>')
      .replace(/^1\. (.*$)/gim, '<ol><li>$1</li></ol>')
      .replace(/<\/ul>\s*<ul>/g, '')
      .replace(/<\/ol>\s*<ol>/g, '')
      .split('\n')
      .filter(line => line.trim() !== '')
      .map(line => {
        if (!line.match(/<\/?(ul|ol|li|h1|h2|h3|pre|code|strong|em|p)>/)) {
          return `<p>${line}</p>`;
        }
        return line;
      })
      .join('');

    return <div className="prose prose-sm dark:prose-invert max-w-none space-y-4" dangerouslySetInnerHTML={{ __html: htmlContent }} />;
};

export function ProjectChatbox({ analysis }: ProjectChatboxProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      question: '',
    },
  });

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollViewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (scrollViewport) {
            scrollViewport.scrollTop = scrollViewport.scrollHeight;
        }
    }
  }, [messages, isBotTyping]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    const userMessage: Message = { sender: 'user', text: values.question };
    setMessages(prev => [...prev, userMessage]);
    form.reset();
    setIsBotTyping(true);

    try {
      const result = await chatAboutProjectAction(
        analysis.originalCode,
        analysis.projectSummary,
        analysis.techStack.join(', '),
        analysis.complexity.level,
        values.question
      );
      const botMessage: Message = { sender: 'bot', text: result.answer };
      setMessages(prev => [...prev, botMessage]);
    } catch (error: any) {
      const errorMessage: Message = { sender: 'bot', text: `Sorry, something went wrong: ${error.message}` };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsBotTyping(false);
    }
  }

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <Bot className="text-primary" />
          Project Q&amp;A
        </CardTitle>
        <CardDescription>
          Ask high-level questions about the project's architecture, purpose, and features.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow p-0 flex flex-col">
        <ScrollArea className="flex-grow h-0" ref={scrollAreaRef}>
            <div className="space-y-4 p-6">
                {messages.length === 0 && (
                    <div className="text-center text-muted-foreground p-8">
                        <p>Ask a question to get started, for example:</p>
                        <p className="font-mono text-sm mt-2 p-2 bg-muted rounded">"What is the main purpose of this project?"</p>
                    </div>
                )}
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex items-start gap-3',
                    message.sender === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.sender === 'bot' && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback><Bot /></AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      'rounded-lg px-4 py-2 max-w-md prose prose-sm dark:prose-invert',
                      message.sender === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    )}
                  >
                    <MarkdownBlock content={message.text} />
                  </div>
                  {message.sender === 'user' && (
                     <Avatar className="h-8 w-8">
                      <AvatarFallback><User /></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isBotTyping && (
                <div className="flex items-start gap-3 justify-start">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback><Bot /></AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-lg px-4 py-3 flex items-center gap-2 font-medium">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="p-6 border-t bg-background">
            <Form {...form}>
                <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex items-center gap-2"
                >
                <FormField
                    control={form.control}
                    name="question"
                    render={({ field }) => (
                    <FormItem className="flex-grow">
                        <FormControl>
                        <Input
                            placeholder="e.g., 'What is the main purpose of this project?'"
                            {...field}
                            disabled={isBotTyping}
                            autoComplete="off"
                            className="text-base"
                        />
                        </FormControl>
                    </FormItem>
                    )}
                />
                <Button type="submit" disabled={isBotTyping} size="icon">
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Send</span>
                </Button>
                </form>
            </Form>
          </div>
      </CardContent>
    </Card>
  );
}

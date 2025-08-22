'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { chatWithCodeAction } from '@/app/actions';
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

interface ChatboxProps {
  repoContent: string;
}

const formSchema = z.object({
  question: z.string().min(1, 'Please enter a question.'),
});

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

export function Chatbox({ repoContent }: ChatboxProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isBotTyping, setIsBotTyping] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      question: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const userMessage: Message = { sender: 'user', text: values.question };
    setMessages(prev => [...prev, userMessage]);
    form.reset();
    setIsBotTyping(true);

    try {
      const result = await chatWithCodeAction(repoContent, values.question);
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
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-2xl">
          <Bot className="text-primary" />
          Chat With Your Code
        </CardTitle>
        <CardDescription>
          Ask questions about the repository to understand it better.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col h-[500px]">
          <ScrollArea className="flex-grow h-0 p-4 border rounded-lg">
            <div className="space-y-4">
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
                      'rounded-lg px-4 py-2 max-w-md',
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
                  <div className="bg-muted rounded-lg px-4 py-2 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex items-center gap-2 pt-4"
            >
              <FormField
                control={form.control}
                name="question"
                render={({ field }) => (
                  <FormItem className="flex-grow">
                    <FormControl>
                      <Input
                        placeholder="e.g., 'What does the main function do?'"
                        {...field}
                        disabled={isBotTyping}
                        autoComplete="off"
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

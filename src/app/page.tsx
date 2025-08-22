import { Header } from "@/components/layout/header";
import { CodeAnalyzer } from "@/components/code-analyzer";
import { ApiDocs } from "@/components/api-docs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-secondary/50 dark:bg-card">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Tabs defaultValue="analyzer" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
            <TabsTrigger value="analyzer">Code Analyzer</TabsTrigger>
            <TabsTrigger value="api">API Docs</TabsTrigger>
          </TabsList>
          <TabsContent value="analyzer">
            <CodeAnalyzer />
          </TabsContent>
          <TabsContent value="api">
            <ApiDocs />
          </TabsContent>
        </Tabs>
      </main>
      <footer className="text-center py-4 text-muted-foreground text-sm">
        <p>Built with Next.js, Genkit, and ShadCN UI.</p>
      </footer>
    </div>
  );
}

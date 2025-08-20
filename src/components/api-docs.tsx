import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CodeBlock = ({ children }: { children: React.ReactNode }) => (
    <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
        <code className="font-code text-sm text-foreground/80">{children}</code>
    </pre>
);

export function ApiDocs() {
  const baseUrl = "https://api.codesonar.dev/v1";

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="text-center pt-4">
        <h2 className="text-3xl font-bold font-headline text-primary">API Documentation</h2>
        <p className="mt-2 text-lg text-muted-foreground">
          Integrate CodeSonar's analysis power into your own applications.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Authentication</CardTitle>
          <CardDescription>
            API requests are authenticated using API keys. Include your key in the `Authorization` header as a Bearer token.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <CodeBlock>
                {`Authorization: Bearer YOUR_API_KEY`}
            </CodeBlock>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Badge variant="outline">POST</Badge>
            <CardTitle className="font-mono text-lg">/analyze</CardTitle>
          </div>
          <CardDescription>
            Submit a repository's content for analysis. The analysis is performed asynchronously.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <h4 className="font-semibold">Request Body</h4>
          <CodeBlock>{`{
  "repoContent": "<The full content of one or more files from the repository>"
}`}
          </CodeBlock>
          <h4 className="font-semibold">Example cURL</h4>
          <CodeBlock>
{`curl -X POST ${baseUrl}/analyze \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "repoContent": "import React from 'react'; export default function App() { return <h1>Hello World</h1>; }"
  }'`}
          </CodeBlock>
          <h4 className="font-semibold">Successful Response (202 Accepted)</h4>
          <CodeBlock>{`{
  "analysisId": "d290f1ee-6c54-4b01-90e6-d701748f0851",
  "status": "pending",
  "message": "Analysis has been queued."
}`}
          </CodeBlock>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Badge variant="outline">GET</Badge>
            <CardTitle className="font-mono text-lg">/repo/{'{analysisId}'}</CardTitle>
          </div>
          <CardDescription>
            Retrieve the results of a specific analysis by its ID.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <h4 className="font-semibold">Example cURL</h4>
          <CodeBlock>
{`curl -X GET ${baseUrl}/repo/d290f1ee-6c54-4b01-90e6-d701748f0851 \\
  -H "Authorization: Bearer YOUR_API_KEY"`}
          </CodeBlock>
          <h4 className="font-semibold">Successful Response (200 OK)</h4>
          <CodeBlock>{`{
  "analysisId": "d290f1ee-6c54-4b01-90e6-d701748f0851",
  "status": "completed",
  "results": {
    "projectSummary": "This is a simple React application that displays 'Hello World'.",
    "techStack": ["React", "JavaScript"],
    "complexity": {
      "level": "Low",
      "justification": "The project consists of a single component with minimal logic."
    },
    "improvements": [
      "Add PropTypes for component props.",
      "Set up a linter and formatter like ESLint and Prettier."
    ]
  }
}`}
          </CodeBlock>
        </CardContent>
      </Card>
    </div>
  );
}

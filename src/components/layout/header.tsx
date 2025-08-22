import { Github, BotMessageSquare } from "lucide-react";
import Link from 'next/link';

export function Header() {
  return (
    <header className="py-4 px-4 md:px-6 bg-card/80 border-b sticky top-0 z-50 backdrop-blur-md">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
           <BotMessageSquare className="h-8 w-8 text-primary" />
          <h1 className="text-2xl md:text-3xl font-bold text-primary">
            CodeSonar
          </h1>
        </Link>
        <div className="flex items-center gap-4">
          <p className="hidden md:block text-muted-foreground font-medium">AI-Powered Repository Analysis</p>
          <a
            href="https://github.com/firebase/studio"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View on GitHub"
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            <Github className="h-6 w-6" />
          </a>
        </div>
      </div>
    </header>
  );
}

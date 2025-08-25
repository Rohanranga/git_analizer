'use client';

import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { Network, Download, Expand } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
   themeVariables: {
    background: '#ffffff',
    primaryColor: '#F0F0F0',
    primaryTextColor: '#333',
    primaryBorderColor: '#888',
    lineColor: '#555',
    textColor: '#333',
    mainBkg: '#F0F0F0',
    errorBkgColor: '#fef2f2',
    errorTextColor: '#b91c1c',
  },
});

interface ArchitectureDiagramProps {
  diagram: string;
}

export function ArchitectureDiagram({ diagram }: ArchitectureDiagramProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [renderId] = useState(() => `mermaid-arch-${Math.random().toString(36).substring(7)}`);

  useEffect(() => {
    let isMounted = true;
    if (diagram) {
      setError(null);
      setSvg(null);
       try {
        mermaid.parse(diagram);
        mermaid
          .render(renderId, `%%{init: {'securityLevel': 'loose'}}%%
${diagram}`)
          .then(({ svg }) => {
            if (isMounted) {
              setSvg(svg);
            }
          })
          .catch((err) => {
            if (isMounted) {
              console.error('Mermaid rendering error:', err);
              setError('Could not render the architecture diagram. The generated syntax might be invalid.');
            }
          });
       } catch (err: any) {
        if (isMounted) {
            console.error('Mermaid parsing error:', err);
            setError(`Could not render architecture diagram. Invalid syntax: ${err.message}`);
        }
       }
    }
     return () => {
      isMounted = false;
    };
  }, [diagram, renderId]);

  const handleDownload = () => {
    if (!svg) return;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'architecture-diagram.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderDiagram = (isFullScreen: boolean = false) => {
    if (error) {
      return <p className="text-destructive text-sm p-4">{error}</p>;
    }
    if (!svg) {
      return <Skeleton className="w-full h-full min-h-[300px]" />;
    }
    return (
      <div 
        className={isFullScreen ? 'w-full h-full flex items-center justify-center' : ''}
        dangerouslySetInnerHTML={{ __html: svg }} 
      />
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 font-headline text-2xl">
          <Network className="text-primary" />
          Application Architecture
        </CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload} disabled={!svg || !!error}>
            <Download />
            Download SVG
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={!svg || !!error}>
                <Expand />
                Full View
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>Architecture Diagram</DialogTitle>
              </DialogHeader>
              <div className="flex-grow overflow-auto">
                {renderDiagram(true)}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="flex items-center justify-center min-h-[300px] bg-card overflow-auto">
        {renderDiagram()}
      </CardContent>
    </Card>
  );
}

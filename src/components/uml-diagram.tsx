'use client';

import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { Project, Share2 } from 'lucide-react';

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

interface UmlDiagramProps {
  diagram: string;
}

export function UmlDiagram({ diagram }: UmlDiagramProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (diagram) {
      setError(null);
      setSvg(null);
      mermaid
        .render('mermaid-graph', diagram)
        .then(({ svg }) => {
          if(isMounted) {
            setSvg(svg);
          }
        })
        .catch(err => {
            if(isMounted) {
                console.error('Mermaid rendering error:', err);
                setError('Could not render the UML diagram. The generated syntax might be invalid.');
            }
        });
    }

    return () => {
        isMounted = false;
    }
  }, [diagram]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-2xl">
          <Share2 className="text-primary" />
          Code Architecture (UML)
        </CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-center min-h-[300px] bg-card overflow-auto">
        {error && <p className="text-destructive text-sm">{error}</p>}
        {!svg && !error && <Skeleton className="w-full h-[300px]" />}
        {svg && !error && (
            <div dangerouslySetInnerHTML={{ __html: svg }} />
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { useState, useCallback } from "react";
import { AnalysisForm } from "@/components/analysis-form";
import { AnalysisResults } from "@/components/analysis-results";
import type { AnalysisState } from "@/app/actions";

export function CodeAnalyzer() {
  const [analysis, setAnalysis] = useState<AnalysisState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSubmission, setLastSubmission] = useState<(() => void) | null>(null);

  const handleFormSubmit = useCallback((submitAction: () => void) => {
    setLastSubmission(() => submitAction);
    submitAction();
  }, []);

  const handleRetry = useCallback(() => {
    if (lastSubmission) {
      lastSubmission();
    }
  }, [lastSubmission]);


  return (
    <div className="grid gap-8 md:grid-cols-12 mt-6">
      <div className="md:col-span-5 lg:col-span-4">
        <AnalysisForm
          setAnalysis={setAnalysis}
          setIsLoading={setIsLoading}
          setError={setError}
          isSubmitting={isLoading}
          onFormSubmit={handleFormSubmit}
        />
      </div>
      <div className="md:col-span-7 lg:col-span-8">
        <AnalysisResults 
          analysis={analysis} 
          isLoading={isLoading} 
          error={error} 
          onRetry={handleRetry}
        />
      </div>
    </div>
  );
}

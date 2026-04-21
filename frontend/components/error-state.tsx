"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <section className="w-full max-w-md mx-auto px-4 py-16">
      <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 mx-auto">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-foreground">
            Something went wrong
          </h3>
          <p className="text-muted-foreground">{message}</p>
        </div>

        {onRetry && (
          <Button variant="outline" onClick={onRetry} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        )}
      </div>
    </section>
  );
}

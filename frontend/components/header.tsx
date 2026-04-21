"use client";

import { Film, Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="w-full border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
            <Film className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="font-semibold text-foreground text-lg">
              Smart Movie Recommender
            </h1>
            <p className="text-xs text-muted-foreground">
              AI-Powered Film Discovery
            </p>
          </div>
        </div>

        {/* Badge */}
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          <span>Content-Based Filtering</span>
        </div>
      </div>
    </header>
  );
}

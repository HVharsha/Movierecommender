"use client";

import { Film, Code, Cpu } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-border/50 bg-card/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Film className="h-4 w-4 text-primary" />
            </div>
            <span className="font-medium text-foreground">
              Smart Movie Recommender
            </span>
          </div>

          {/* Tech Stack */}
          <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Code className="h-4 w-4" />
              <span>Next.js + Python</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Cpu className="h-4 w-4" />
              <span>TF-IDF + Cosine Similarity</span>
            </div>
          </div>

          {/* Copyright */}
          <p className="text-sm text-muted-foreground">
            Built with Machine Learning
          </p>
        </div>
      </div>
    </footer>
  );
}

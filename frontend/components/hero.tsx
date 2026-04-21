"use client";

import { Sparkles, Zap, Brain, Search } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-4 py-2 text-primary mb-8 animate-in fade-in slide-in-from-bottom-4">
          <Sparkles className="h-4 w-4" />
          <span className="text-sm font-medium">
            Powered by Machine Learning
          </span>
        </div>

        {/* Main Title */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: "100ms" }}>
          Discover Your Next
          <br />
          <span className="gradient-text">Favorite Film</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: "200ms" }}>
          Our AI analyzes plot, genres, and themes using advanced NLP techniques
          to find movies perfectly matched to your taste.
        </p>

        {/* Feature Pills */}
        <div className="flex flex-wrap justify-center gap-4 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: "300ms" }}>
          <div className="flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2 text-sm text-muted-foreground">
            <Brain className="h-4 w-4 text-primary" />
            <span>TF-IDF Vectorization</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2 text-sm text-muted-foreground">
            <Search className="h-4 w-4 text-primary" />
            <span>Cosine Similarity</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2 text-sm text-muted-foreground">
            <Zap className="h-4 w-4 text-primary" />
            <span>150+ Movies</span>
          </div>
        </div>
      </div>
    </section>
  );
}

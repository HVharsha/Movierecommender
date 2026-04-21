"use client";

import { MovieCard } from "./movie-card";
import { Film, Sparkles } from "lucide-react";

interface Recommendation {
  title: string;
  genres: string;
  overview: string;
  similarity_score: number;
  poster_url?: string | null;
}

interface RecommendationGridProps {
  recommendations: Recommendation[];
  queryMovie: string;
  queryPoster?: string | null;
}

export function RecommendationGrid({
  recommendations,
  queryMovie,
  queryPoster,
}: RecommendationGridProps) {
  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="w-full max-w-7xl mx-auto px-4 py-12">
      {/* Section Header */}
      <div className="mb-10 text-center animate-in fade-in slide-in-from-bottom-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-primary mb-4">
          <Sparkles className="h-4 w-4" />
          <span className="text-sm font-medium">AI-Powered Recommendations</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2 text-balance">
          Movies Similar to{" "}
          <span className="gradient-text">{queryMovie}</span>
        </h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Powered by content analysis, genre matching, and plot similarity algorithms
        </p>
      </div>

      {/* Query Movie Preview */}
      {queryPoster && (
        <div className="mb-10 flex justify-center animate-in fade-in slide-in-from-bottom-4">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-primary/30 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
            <div className="relative w-32 aspect-[2/3] rounded-lg overflow-hidden border-2 border-primary/30">
              <img
                src={queryPoster}
                alt={queryMovie}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-2 left-2 right-2">
                <p className="text-xs font-medium text-white/90 truncate text-center">
                  Your Pick
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="flex justify-center gap-6 mb-10 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: "100ms" }}>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Film className="h-4 w-4" />
          <span className="text-sm">{recommendations.length} matches found</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="text-sm">
            Top match: <span className="text-primary font-semibold">{recommendations[0]?.similarity_score}%</span>
          </span>
        </div>
      </div>

      {/* Recommendations Grid - Optimized for 5 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {recommendations.map((movie, index) => (
          <MovieCard
            key={movie.title}
            title={movie.title}
            genres={movie.genres}
            overview={movie.overview}
            similarityScore={movie.similarity_score}
            posterUrl={movie.poster_url}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}

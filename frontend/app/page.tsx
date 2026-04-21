"use client";

import { useState, useCallback } from "react";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { MovieSelector } from "@/components/movie-selector";
import { RecommendationGrid } from "@/components/recommendation-grid";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { EmptyState } from "@/components/empty-state";
import { Footer } from "@/components/footer";

interface Recommendation {
  title: string;
  genres: string;
  overview: string;
  similarity_score: number;
  poster_url?: string | null;
}

interface RecommendationResponse {
  query: string;
  query_poster?: string | null;
  recommendations: Recommendation[];
}

export default function Home() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [queryMovie, setQueryMovie] = useState<string>("");
  const [queryPoster, setQueryPoster] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleRecommend = useCallback(async (movie: string) => {
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    setQueryMovie(movie);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/recommend/${encodeURIComponent(movie)}`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Movie not found. Please try another title.");
        }
        throw new Error("Failed to get recommendations. Please try again.");
      }

      const data: RecommendationResponse = await response.json();
      setQueryMovie(data.query);
      setQueryPoster(data.query_poster || null);
      setRecommendations(data.recommendations);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setRecommendations([]);
      setQueryPoster(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRetry = useCallback(() => {
    if (queryMovie) {
      handleRecommend(queryMovie);
    }
  }, [queryMovie, handleRecommend]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <Hero />

        {/* Movie Selector Section */}
        <section className="w-full max-w-7xl mx-auto px-4 pb-8">
          <MovieSelector onRecommend={handleRecommend} isLoading={isLoading} />
        </section>

        {/* Results Section */}
        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : recommendations.length > 0 ? (
          <RecommendationGrid
            recommendations={recommendations}
            queryMovie={queryMovie}
            queryPoster={queryPoster}
          />
        ) : hasSearched ? (
          <ErrorState
            message="No recommendations found for this movie."
            onRetry={handleRetry}
          />
        ) : (
          <EmptyState />
        )}
      </main>

      <Footer />
    </div>
  );
}

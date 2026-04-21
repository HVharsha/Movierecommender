"use client";

import { useState, useCallback } from "react";
import { MovieAutocomplete } from "./movie-autocomplete";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Film } from "lucide-react";

interface MovieSelectorProps {
  onRecommend: (movie: string) => void;
  isLoading?: boolean;
}

export function MovieSelector({ onRecommend, isLoading }: MovieSelectorProps) {
  const [selectedMovie, setSelectedMovie] = useState<string>("");

  const handleSelect = useCallback((movie: string) => {
    setSelectedMovie(movie);
  }, []);

  const handleRecommend = useCallback(() => {
    if (selectedMovie) {
      onRecommend(selectedMovie);
    }
  }, [selectedMovie, onRecommend]);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col gap-4">
        {/* Search Input */}
        <MovieAutocomplete
          onSelect={handleSelect}
          placeholder="Search for a movie you like..."
        />

        {/* Selected Movie & Recommend Button */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          {selectedMovie && (
            <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 border border-primary/20 animate-in fade-in slide-in-from-bottom-2">
              <Film className="h-5 w-5 text-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground">Selected movie</p>
                <p className="text-sm font-medium text-foreground truncate">
                  {selectedMovie}
                </p>
              </div>
            </div>
          )}
          
          <Button
            size="lg"
            onClick={handleRecommend}
            disabled={!selectedMovie || isLoading}
            className="h-14 px-8 text-base font-semibold gap-2 w-full sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Finding Similar Movies...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Get Recommendations
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Helper Text */}
      {!selectedMovie && (
        <p className="text-center text-sm text-muted-foreground">
          Start typing to search our collection of 150+ movies
        </p>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { Film, Star, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

interface MovieCardProps {
  title: string;
  genres: string;
  overview: string;
  similarityScore?: number;
  posterUrl?: string | null;
  index?: number;
}

export function MovieCard({
  title,
  genres,
  overview,
  similarityScore,
  posterUrl,
  index = 0,
}: MovieCardProps) {
  const [imageError, setImageError] = useState(false);
  const genreList = genres.split(" ").filter(Boolean);
  const hasPoster = posterUrl && !imageError;

  return (
    <div
      className={cn(
        "group relative rounded-xl border border-border bg-card overflow-hidden transition-all duration-300 hover:border-primary/50 card-glow",
        "animate-in fade-in slide-in-from-bottom-4"
      )}
      style={{ animationDelay: `${index * 75}ms`, animationFillMode: "both" }}
    >
      {/* Poster Image */}
      <div className="relative aspect-[2/3] bg-secondary overflow-hidden">
        {hasPoster ? (
          <Image
            src={posterUrl}
            alt={`${title} poster`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-secondary to-secondary/80">
            <Film className="h-16 w-16 text-muted-foreground/30 mb-2" />
            <span className="text-xs text-muted-foreground/50">No poster available</span>
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/60 to-transparent" />
        
        {/* Rank Badge */}
        {similarityScore !== undefined && (
          <div className="absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm shadow-lg shadow-primary/30 z-10">
            {index + 1}
          </div>
        )}

        {/* Similarity Score Badge */}
        {similarityScore !== undefined && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/90 backdrop-blur-sm px-3 py-1.5 text-primary z-10">
            <Star className="h-4 w-4 fill-primary" />
            <span className="text-sm font-semibold">{similarityScore}%</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Title */}
        <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-200 line-clamp-2 mb-3">
          {title}
        </h3>

        {/* Genres */}
        <div className="mb-4 flex flex-wrap gap-2">
          {genreList.slice(0, 3).map((genre, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs font-medium text-muted-foreground"
            >
              <Tag className="h-3 w-3" />
              {genre}
            </span>
          ))}
          {genreList.length > 3 && (
            <span className="inline-flex items-center rounded-md bg-secondary px-2 py-1 text-xs font-medium text-muted-foreground">
              +{genreList.length - 3}
            </span>
          )}
        </div>

        {/* Overview */}
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {overview}
        </p>
      </div>

      {/* Hover gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  );
}

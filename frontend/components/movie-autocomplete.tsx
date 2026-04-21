"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import useSWR from "swr";
import { Search, Film, Loader2, X, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
const API_BASE = "http://127.0.0.1:8000";
interface Movie {
  title: string;
  genres: string;
  overview?: string;
}

interface SearchResult {
  title: string;
  genres: string;
  overview: string;
}

interface MovieAutocompleteProps {
  onSelect: (movie: string) => void;
  placeholder?: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function MovieAutocomplete({
  onSelect,
  placeholder = "Search for a movie...",
}: MovieAutocompleteProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search
  const debouncedQuery = useDebounce(query, 150);

  // Fetch search results
  const { data: searchData, isLoading: isSearching } = useSWR<{
    results: SearchResult[];
  }>(
    debouncedQuery.length >= 2
      ? `${API_BASE}/search?q=${encodeURIComponent(debouncedQuery)}`
      : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  // Fetch all movies for initial suggestions
  const { data: moviesData } = useSWR<{ movies: Movie[] }>(
  `${API_BASE}/movies`,
  fetcher
);

  const results = searchData?.results ?? [];
  const suggestions = query.length < 2
    ? (moviesData?.movies?.slice(0, 8) ?? [])
    : results;

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) {
        if (e.key === "ArrowDown" || e.key === "Enter") {
          setIsOpen(true);
        }
        return;
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < suggestions.length - 1 ? prev + 1 : prev
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
          break;
        case "Enter":
          e.preventDefault();
          if (selectedIndex >= 0 && suggestions[selectedIndex]) {
            handleSelect(suggestions[selectedIndex].title);
          }
          break;
        case "Escape":
          setIsOpen(false);
          setSelectedIndex(-1);
          inputRef.current?.blur();
          break;
      }
    },
    [isOpen, selectedIndex, suggestions]
  );

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const selectedItem = listRef.current.children[selectedIndex] as HTMLElement;
      if (selectedItem) {
        selectedItem.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex]);

  const handleSelect = useCallback(
    (title: string) => {
      setQuery(title);
      setIsOpen(false);
      setSelectedIndex(-1);
      onSelect(title);
    },
    [onSelect]
  );

  const handleClear = useCallback(() => {
    setQuery("");
    setIsOpen(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  }, []);

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Search Input */}
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10">
          {isSearching ? (
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
          ) : (
            <Search className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            "w-full h-14 pl-12 pr-12 text-base rounded-xl",
            "bg-card border-2 border-border text-foreground",
            "placeholder:text-muted-foreground",
            "focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20",
            "transition-all duration-200"
          )}
          autoComplete="off"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls="movie-suggestions"
          role="combobox"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-secondary transition-colors"
            aria-label="Clear search"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-2 rounded-xl border border-border bg-popover shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-2 border-b border-border">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide px-2">
              {query.length < 2 ? "Popular Movies" : `Results for "${query}"`}
            </span>
          </div>
          <ul
            ref={listRef}
            id="movie-suggestions"
            role="listbox"
            className="max-h-80 overflow-y-auto p-2"
          >
            {suggestions.map((movie, index) => (
              <li
                key={movie.title}
                role="option"
                aria-selected={selectedIndex === index}
                onClick={() => handleSelect(movie.title)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors",
                  selectedIndex === index
                    ? "bg-primary/10 text-foreground"
                    : "hover:bg-secondary/50"
                )}
              >
                <div className="flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                  <Film className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">
                    {movie.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    {movie.genres
                      .split(" ")
                      .slice(0, 3)
                      .map((genre, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 text-xs text-muted-foreground"
                        >
                          <Tag className="h-3 w-3" />
                          {genre}
                        </span>
                      ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="p-2 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              Press <kbd className="px-1.5 py-0.5 rounded bg-secondary text-foreground font-mono text-xs">Enter</kbd> to select,{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-secondary text-foreground font-mono text-xs">Esc</kbd> to close
            </p>
          </div>
        </div>
      )}

      {/* No results message */}
      {isOpen && query.length >= 2 && !isSearching && results.length === 0 && (
        <div className="absolute z-50 w-full mt-2 rounded-xl border border-border bg-popover shadow-xl p-8 text-center animate-in fade-in slide-in-from-top-2 duration-200">
          <Film className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-muted-foreground">No movies found for &quot;{query}&quot;</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Try a different search term
          </p>
        </div>
      )}
    </div>
  );
}

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

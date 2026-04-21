"use client";

import { Film, ArrowUp } from "lucide-react";

export function EmptyState() {
  return (
    <section className="w-full max-w-md mx-auto px-4 py-16">
      <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-secondary mx-auto relative">
          <Film className="h-10 w-10 text-muted-foreground" />
          <div className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <ArrowUp className="h-4 w-4" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-foreground">
            Select a Movie
          </h3>
          <p className="text-muted-foreground leading-relaxed">
            Choose a movie you love from the dropdown above and we&apos;ll find
            similar films you might enjoy.
          </p>
        </div>

        {/* How It Works */}
        <div className="pt-8 space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            How It Works
          </h4>
          <div className="grid gap-4 text-left max-w-sm mx-auto">
            <div className="flex gap-4 items-start">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold text-sm">
                1
              </div>
              <div>
                <h5 className="font-medium text-foreground text-sm">
                  Select a Movie
                </h5>
                <p className="text-xs text-muted-foreground">
                  Pick any film from our collection
                </p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold text-sm">
                2
              </div>
              <div>
                <h5 className="font-medium text-foreground text-sm">
                  AI Analysis
                </h5>
                <p className="text-xs text-muted-foreground">
                  We analyze plot, genres, and themes
                </p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-semibold text-sm">
                3
              </div>
              <div>
                <h5 className="font-medium text-foreground text-sm">
                  Get Recommendations
                </h5>
                <p className="text-xs text-muted-foreground">
                  Discover 10 similar films instantly
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

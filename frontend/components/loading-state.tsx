"use client";

export function LoadingState() {
  return (
    <section className="w-full max-w-7xl mx-auto px-4 py-12">
      <div className="mb-8 text-center">
        <div className="h-8 w-48 mx-auto shimmer rounded-full mb-4" />
        <div className="h-10 w-96 mx-auto shimmer rounded-lg mb-2" />
        <div className="h-6 w-64 mx-auto shimmer rounded-lg" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-border bg-card p-6 animate-in fade-in"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="h-12 w-12 shimmer rounded-lg" />
              <div className="h-8 w-16 shimmer rounded-full" />
            </div>
            <div className="h-6 w-3/4 shimmer rounded-lg mb-3" />
            <div className="flex gap-2 mb-4">
              <div className="h-6 w-16 shimmer rounded-md" />
              <div className="h-6 w-20 shimmer rounded-md" />
              <div className="h-6 w-14 shimmer rounded-md" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full shimmer rounded" />
              <div className="h-4 w-5/6 shimmer rounded" />
              <div className="h-4 w-4/6 shimmer rounded" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// Shown while a scoreboard or game page loads (for example after picking another date), so navigation never feels frozen.
export default function Loading() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <div className="h-14 animate-pulse border-2 border-zinc-800" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="slide-in h-28 animate-pulse border-2 border-zinc-800 bg-zinc-900/40" style={{ "--d": `${i * 60}ms` } as React.CSSProperties} />
        ))}
      </div>
    </div>
  );
}

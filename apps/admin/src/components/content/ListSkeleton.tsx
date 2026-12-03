/* Stands in for a list while it loads. It belongs to the list's own layout, so
   opening an entry over the list never brings it back. */
export function ListSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <div className="bg-muted mb-2 h-7 w-44 rounded" />
      <div className="bg-muted mb-6 h-4 w-72 max-w-full rounded" />
      <div className="bg-muted mb-3 h-11 w-full max-w-xs rounded-lg sm:h-9" />
      <div className="divide-y rounded-lg border">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="flex gap-6 px-3 py-4">
            <div className="bg-muted h-3.5 w-1/4 rounded" />
            <div className="bg-muted h-3.5 w-1/2 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

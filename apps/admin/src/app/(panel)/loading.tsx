export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <div className="bg-muted mb-8 h-7 w-44 rounded" />
      <div className="divide-y border-y">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="space-y-2 py-4">
            <div className="bg-muted h-3.5 w-1/3 rounded" />
            <div className="bg-muted h-3.5 w-2/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

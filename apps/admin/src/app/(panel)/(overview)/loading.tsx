export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <div className="bg-muted mb-8 h-7 w-44 rounded" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((card) => (
          <div key={card} className="space-y-3 rounded-xl border p-4">
            <div className="bg-muted h-3.5 w-1/3 rounded" />
            <div className="bg-muted h-3.5 w-2/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

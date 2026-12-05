export default function Loading() {
  return (
    <div role="status" aria-label="Loading">
      <div className="bg-muted mb-2 h-7 w-44 rounded" />
      <div className="bg-muted mb-6 h-4 w-72 max-w-full rounded" />
      <div className="space-y-5 rounded-lg border p-4 md:p-6">
        {[0, 1, 2].map((field) => (
          <div key={field} className="space-y-2">
            <div className="bg-muted h-3.5 w-24 rounded" />
            <div className="bg-muted h-9 w-full rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

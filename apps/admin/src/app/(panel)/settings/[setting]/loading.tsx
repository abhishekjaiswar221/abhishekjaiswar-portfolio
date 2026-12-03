export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="max-w-5xl space-y-5">
      <div className="bg-muted h-7 w-44 rounded" />
      {[0, 1, 2].map((field) => (
        <div key={field} className="space-y-2">
          <div className="bg-muted h-3.5 w-24 rounded" />
          <div className="bg-muted h-9 w-full rounded-md" />
        </div>
      ))}
    </div>
  );
}

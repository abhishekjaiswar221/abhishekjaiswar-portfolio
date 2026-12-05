export function LoadFailure({ retry }: { retry: () => void }) {
  return (
    <section className="page-head">
      <div className="wrap">
        <h1>This page didn&apos;t load</h1>
        <p className="lede">
          Something went wrong on my side. Try again in a moment.
        </p>
        <p className="more">
          <button
            className="btn btn--primary"
            type="button"
            onClick={() => retry()}
          >
            Try again
          </button>
        </p>
      </div>
    </section>
  );
}

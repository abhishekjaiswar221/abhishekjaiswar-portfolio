import Link from "next/link";

export function PageHeader({
  title,
  note,
  back,
  action,
}: {
  title: string;
  note?: string;
  back?: { href: string; label: string };
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6">
      {back && (
        <nav aria-label="Breadcrumb">
          <Link
            href={back.href}
            className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline sm:min-h-8"
          >
            {back.label}
          </Link>
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          {note && (
            <p className="text-muted-foreground mt-1 text-sm tabular-nums">
              {note}
            </p>
          )}
        </div>
        {action}
      </div>
    </header>
  );
}

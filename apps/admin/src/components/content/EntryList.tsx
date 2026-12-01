import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { reorderEntry } from "@/lib/content/actions";
import type { Resource, Row } from "@/lib/content/resource";
import { isManual } from "@/lib/content/store";
import { PendingButton } from "./PendingButton";

function MoveButton({
  slug,
  id,
  title,
  direction,
  unavailable,
}: {
  slug: string;
  id: number;
  title: string;
  direction: "up" | "down";
  unavailable: boolean;
}) {
  const Icon = direction === "up" ? ArrowUpIcon : ArrowDownIcon;
  return (
    <form action={reorderEntry.bind(null, slug, id, direction)}>
      <PendingButton
        variant="ghost"
        unavailable={unavailable}
        aria-label={`Move ${title} ${direction}`}
        className="size-11 sm:h-6 sm:w-8"
      >
        <Icon />
      </PendingButton>
    </form>
  );
}

export function EntryList({
  resource,
  rows,
}: {
  resource: Resource;
  rows: Row[];
}) {
  const manual = isManual(resource);

  return (
    <ol className="divide-y border-y">
      {rows.map((row, index) => {
        const { title, detail, tag } = resource.summary(row);
        return (
          <li key={row.id} className="flex items-center gap-3 py-2">
            {manual && (
              <div className="-ml-2 flex shrink-0 flex-col">
                <MoveButton
                  slug={resource.slug}
                  id={row.id}
                  title={title}
                  direction="up"
                  unavailable={index === 0}
                />
                <MoveButton
                  slug={resource.slug}
                  id={row.id}
                  title={title}
                  direction="down"
                  unavailable={index === rows.length - 1}
                />
              </div>
            )}
            <Link
              href={`/content/${resource.slug}/${row.id}`}
              className="group flex min-h-11 min-w-0 flex-1 flex-col justify-center rounded-sm py-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <span className="block min-w-0">
                <span className="line-clamp-2 text-[0.9375rem] font-medium underline-offset-4 group-hover:underline sm:line-clamp-1">
                  {title}
                </span>
                {detail && (
                  <span className="text-muted-foreground line-clamp-1 text-sm">
                    {detail}
                  </span>
                )}
              </span>
              {tag && (
                <Badge variant="outline" className="mt-1 sm:mt-0">
                  {tag}
                </Badge>
              )}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

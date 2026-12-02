import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { reorderEntry } from "@/lib/content/actions";
import type { Resource, Row } from "@/lib/content/resource";
import { isManual } from "@/lib/content/store";
import { formatDate } from "@/lib/format";
import { ClickableRow } from "./ClickableRow";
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
        className="size-11 sm:size-7"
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
  const entries = rows.map((row) => ({ row, ...resource.summary(row) }));
  const detailed = entries.some((entry) => entry.detail);
  const tagged = entries.some((entry) => entry.tag);

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            {manual && <TableHead className="w-28 sm:w-20">Order</TableHead>}
            <TableHead className={detailed ? "md:w-[30%]" : ""}>
              {resource.noun.charAt(0).toUpperCase() + resource.noun.slice(1)}
            </TableHead>
            {detailed && (
              <TableHead className="hidden md:table-cell">Details</TableHead>
            )}
            {tagged && (
              <TableHead className="hidden w-28 sm:table-cell">Tag</TableHead>
            )}
            <TableHead className="hidden w-28 lg:table-cell">Edited</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map(({ row, title, detail, tag }, index) => {
            const href = `/content/${resource.slug}/${row.id}`;
            return (
              <ClickableRow key={row.id} href={href}>
                {manual && (
                  <TableCell className="px-1">
                    <div className="flex">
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
                        unavailable={index === entries.length - 1}
                      />
                    </div>
                  </TableCell>
                )}
                <TableCell>
                  <Link
                    href={href}
                    scroll={false}
                    className="flex min-h-9 flex-col justify-center rounded-sm underline-offset-4 hover:underline"
                  >
                    <span className="line-clamp-2 break-words font-medium sm:line-clamp-1">
                      {title}
                    </span>
                  </Link>
                  {/* the hidden columns, folded under the title */}
                  {detail && (
                    <p className="text-muted-foreground line-clamp-1 break-all md:hidden">
                      {detail}
                    </p>
                  )}
                  {tag && (
                    <Badge variant="outline" className="mt-1 sm:hidden">
                      {tag}
                    </Badge>
                  )}
                </TableCell>
                {detailed && (
                  <TableCell className="text-muted-foreground hidden md:table-cell">
                    <p className="line-clamp-1 break-all">{detail}</p>
                  </TableCell>
                )}
                {tagged && (
                  <TableCell className="hidden sm:table-cell">
                    {tag && <Badge variant="outline">{tag}</Badge>}
                  </TableCell>
                )}
                <TableCell className="text-muted-foreground hidden whitespace-nowrap tabular-nums lg:table-cell">
                  {formatDate(row.updatedAt)}
                </TableCell>
              </ClickableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableHead } from "@/components/ui/table";
import { setEntryActive } from "@/lib/content/actions";
import type { Resource, Row } from "@/lib/content/resource";
import { isManual } from "@/lib/content/store";
import { formatDate } from "@/lib/format";
import { ActiveSwitch } from "./ActiveSwitch";
import { ClickableRow } from "./ClickableRow";
import { FilterTable } from "./FilterTable";
import { SortableRow } from "./SortableRows";

export function EntryList({
  resource,
  rows,
}: {
  resource: Resource;
  rows: Row[];
}) {
  const manual = isManual(resource);
  const switchable = Boolean(resource.table.active);
  const entries = rows.map((row) => ({ row, ...resource.summary(row) }));
  const detailed = entries.some((entry) => entry.detail);
  const tagged = entries.some((entry) => entry.tag);

  return (
    <FilterTable
      label={resource.title.toLowerCase()}
      sortSlug={manual ? resource.slug : undefined}
      head={
        <>
          {manual && (
            <TableHead className="w-14">
              <span className="sr-only">Order</span>
            </TableHead>
          )}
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
          {switchable && <TableHead className="w-28">Visibility</TableHead>}
        </>
      }
      rows={entries.map(({ row, title, detail, tag }) => {
        const href = `/content/${resource.slug}/${row.id}`;
        const hidden = row.active === false;
        const cells = (
          <>
            <TableCell>
              <Link
                href={href}
                scroll={false}
                className="flex min-h-9 flex-col justify-center rounded-sm underline-offset-4 hover:underline"
              >
                <span
                  className={`line-clamp-2 break-words font-medium sm:line-clamp-1 ${hidden ? "text-muted-foreground" : ""}`}
                >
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
                <Badge variant="secondary" className="mt-1 sm:hidden">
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
                {tag && <Badge variant="secondary">{tag}</Badge>}
              </TableCell>
            )}
            <TableCell className="text-muted-foreground hidden whitespace-nowrap tabular-nums lg:table-cell">
              {formatDate(row.updatedAt)}
            </TableCell>
            {switchable && (
              <TableCell>
                <ActiveSwitch
                  title={title}
                  active={!hidden}
                  save={setEntryActive.bind(null, resource.slug, row.id)}
                />
              </TableCell>
            )}
          </>
        );
        return {
          id: row.id,
          title,
          /* so a search for "hidden" finds what is hidden */
          text: [title, detail, tag, hidden && "hidden"]
            .filter(Boolean)
            .join(" "),
          row: manual ? (
            <SortableRow key={row.id} id={row.id} href={href} title={title}>
              {cells}
            </SortableRow>
          ) : (
            <ClickableRow key={row.id} href={href}>
              {cells}
            </ClickableRow>
          ),
        };
      })}
    />
  );
}

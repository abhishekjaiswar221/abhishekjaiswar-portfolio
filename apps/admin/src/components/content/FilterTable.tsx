"use client";

/* A table with a search box over it, and an unread filter where entries can be
   unread. The rows are drawn on the server; this only picks which to show. */
import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import { matches } from "@/lib/content/filter";
import { SortableRows } from "./SortableRows";

export type FilterRow = {
  id: number;
  /* everything the search looks through */
  text: string;
  /* what the row is called, where rows can be dragged */
  title?: string;
  unread?: boolean;
  row: React.ReactNode;
};

export function FilterTable({
  label,
  head,
  rows,
  unreadFilter = false,
  sortSlug,
  action,
}: {
  /* what is listed, in the plural: "testimonials" */
  label: string;
  /* the header cells */
  head: React.ReactNode;
  rows: FilterRow[];
  unreadFilter?: boolean;
  /* the kind of content, where its rows are put in order by hand */
  sortSlug?: string;
  /* a button that sits beside the search box */
  action?: React.ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const unread = rows.filter((row) => row.unread).length;
  const shown = rows.filter(
    (row) => matches(row.text, query) && (!onlyUnread || row.unread),
  );
  const filtering = shown.length < rows.length;
  const table = (list: FilterRow[]) => (
    <div className="bg-card overflow-hidden rounded-lg border">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>{head}</TableRow>
        </TableHeader>
        <TableBody>{list.map((row) => row.row)}</TableBody>
      </Table>
    </div>
  );

  const clear = () => {
    setQuery("");
    setOnlyUnread(false);
  };

  return (
    /* moving entries makes no sense in part of a list, so the handles hide */
    <div
      className="group/filter space-y-3"
      data-filtering={filtering || undefined}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <SearchIcon
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2"
          />
          <Input
            type="search"
            aria-label={`Search ${label}`}
            placeholder={`Search ${label}`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11 pl-8 sm:h-9"
          />
        </div>
        {action}
        {unreadFilter && (
          <div role="group" aria-label="Show" className="flex gap-1">
            {[
              { value: false, text: "All" },
              { value: true, text: `Unread (${unread})` },
            ].map((option) => (
              <Button
                key={option.text}
                type="button"
                variant={onlyUnread === option.value ? "secondary" : "ghost"}
                aria-pressed={onlyUnread === option.value}
                onClick={() => setOnlyUnread(option.value)}
                className="h-11 tabular-nums sm:h-9"
              >
                {option.text}
              </Button>
            ))}
          </div>
        )}
        <p role="status" className="text-muted-foreground text-sm tabular-nums">
          {filtering ? `${shown.length} of ${rows.length}` : ""}
        </p>
      </div>
      {shown.length > 0 ? (
        sortSlug ? (
          <SortableRows slug={sortSlug} rows={rows}>
            {(ordered) => table(ordered.filter((row) => shown.includes(row)))}
          </SortableRows>
        ) : (
          table(shown)
        )
      ) : (
        <div className="border-input flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
          <p className="text-muted-foreground break-words text-sm">
            {query.trim()
              ? `Nothing matches “${query.trim()}”.`
              : `No unread ${label}.`}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={clear}
            className="h-11 sm:h-9"
          >
            Show all
          </Button>
        </div>
      )}
    </div>
  );
}

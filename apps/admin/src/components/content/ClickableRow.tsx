"use client";

/* A table row that opens its entry wherever it is pressed. The link inside it
   stays the way in for keyboards and screen readers. */
import { usePathname, useRouter } from "next/navigation";
import { TableRow } from "@/components/ui/table";

export function ClickableRow({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const open = usePathname() === href;

  return (
    <TableRow
      data-state={open ? "selected" : undefined}
      className="hover:bg-muted/50 cursor-pointer"
      onClick={(event) => {
        /* links and buttons in the row do their own work, and dragging to
           copy text is not a press */
        if ((event.target as Element).closest("a, button, form")) return;
        if (window.getSelection()?.toString()) return;
        router.push(href, { scroll: false });
      }}
    >
      {children}
    </TableRow>
  );
}

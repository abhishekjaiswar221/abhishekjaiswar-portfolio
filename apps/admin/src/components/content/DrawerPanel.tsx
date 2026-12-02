/* What sits inside the sidebar: a heading that stays put over a body that
   scrolls. */
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function DrawerPanel({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SheetHeader className="border-b py-4 pl-5 pr-14">
        <SheetTitle className="break-words text-lg font-semibold">
          {title}
        </SheetTitle>
        <SheetDescription className="tabular-nums">{note}</SheetDescription>
      </SheetHeader>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
    </>
  );
}

export function DrawerLoading() {
  return (
    <DrawerPanel title="Loading" note="One moment.">
      <div aria-hidden="true" className="space-y-5">
        {[0, 1, 2, 3].map((field) => (
          <div key={field} className="space-y-2">
            <div className="bg-muted h-3.5 w-24 rounded" />
            <div className="bg-muted h-9 w-full rounded-md" />
          </div>
        ))}
      </div>
    </DrawerPanel>
  );
}

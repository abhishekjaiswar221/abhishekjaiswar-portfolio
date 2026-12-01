import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PanelNotFound() {
  return (
    <div className="border-input flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
      <h1 className="text-lg font-semibold">Nothing here</h1>
      <p className="text-muted-foreground text-sm">
        This entry may have been deleted, or the address is wrong.
      </p>
      <Button asChild className="h-11 sm:h-9">
        <Link href="/">Go to the overview</Link>
      </Button>
    </div>
  );
}

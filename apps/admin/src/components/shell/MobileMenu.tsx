"use client";

import { MenuIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NavLinks } from "./NavLinks";
import type { NavSection } from "./navigation";

export function MobileMenu({ sections }: { sections: NavSection[] }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" className="size-11 md:hidden" aria-label="Menu">
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="gap-0">
        <SheetTitle className="px-5 py-4">Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Every screen of the admin.
        </SheetDescription>
        <nav aria-label="Content" className="flex-1 overflow-y-auto px-3 pb-4">
          <NavLinks sections={sections} onNavigate={() => setOpen(false)} />
        </nav>
      </SheetContent>
    </Sheet>
  );
}

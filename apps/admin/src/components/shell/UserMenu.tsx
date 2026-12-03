"use client";

/* Who is signed in, and the way out */
import { ChevronDownIcon, ExternalLinkIcon, LogOutIcon } from "lucide-react";
import Image from "next/image";
import { startTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth/actions";

export type User = { name: string; email: string; image: string | null };

/* the GitHub picture, or initials when there is none or it will not load */
function Avatar({ user }: { user: User }) {
  const [broken, setBroken] = useState(false);
  const initials = user.name
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (user.image && !broken) {
    return (
      <Image
        src={user.image}
        alt=""
        width={28}
        height={28}
        unoptimized
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="size-7 shrink-0 rounded-full border"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="bg-primary text-primary-foreground grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold"
    >
      {initials}
    </span>
  );
}

export function UserMenu({ user, siteUrl }: { user: User; siteUrl?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`Account: ${user.name}`}
          className="h-11 gap-2 px-2 md:h-9"
        >
          <Avatar user={user} />
          <span className="hidden max-w-40 truncate lg:inline">
            {user.name}
          </span>
          <ChevronDownIcon className="text-muted-foreground hidden lg:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar user={user} />
          <div className="min-w-0 text-sm">
            <p className="truncate font-medium">{user.name}</p>
            <p className="text-muted-foreground truncate text-xs">
              {user.email}
            </p>
          </div>
        </div>
        <DropdownMenuSeparator />
        {siteUrl && (
          <DropdownMenuItem asChild>
            <a href={siteUrl} target="_blank" rel="noopener">
              <ExternalLinkIcon />
              View the site
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => startTransition(() => signOut())}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

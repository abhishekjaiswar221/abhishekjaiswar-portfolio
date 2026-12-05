/* The frame around every signed-in screen: a sidebar on wide screens and a bar
   across the top, where phones also find the menu. */
import { ExternalLinkIcon } from "lucide-react";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "./Breadcrumb";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { navigation } from "./navigation";
import { ProductName } from "./ProductName";
import { QuickJump } from "./QuickJump";
import { UserMenu, type User } from "./UserMenu";

export function Shell({
  user,
  photo,
  unread,
  siteUrl,
  children,
}: {
  user: User;
  /* the profile picture, while it shows */
  photo?: string;
  /* messages not yet opened */
  unread: number;
  /* the public site, when the admin knows where it is */
  siteUrl?: string;
  children: React.ReactNode;
}) {
  const nav = navigation(unread);

  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <aside className="bg-card sticky top-0 hidden h-dvh flex-col border-r md:flex">
        <div className="flex h-14 shrink-0 items-center border-b px-5">
          <ProductName photo={photo} />
        </div>
        <nav
          aria-label="Content"
          className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:thin]"
        >
          <NavLinks sections={nav} />
        </nav>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="bg-background sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b px-2 md:px-6">
          <MobileMenu sections={nav} />
          <div className="min-w-0 flex-1">
            <Breadcrumb sections={nav} />
          </div>
          <QuickJump sections={nav} />
          {siteUrl && (
            <Button
              asChild
              variant="ghost"
              className="hidden h-9 md:inline-flex"
            >
              <a href={siteUrl} target="_blank" rel="noopener">
                <ExternalLinkIcon />
                View site
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          )}
          <AnimatedThemeToggler />
          <UserMenu user={user} siteUrl={siteUrl} />
        </header>
        <main
          id="main"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 py-6 outline-none md:px-6 md:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

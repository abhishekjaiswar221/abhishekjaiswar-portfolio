/* The frame around every signed-in screen: a sidebar on wide screens, a top bar
   with a menu on phones. */
import { sections } from "@/lib/content/resources";
import { settingForms } from "@/lib/content/settings";
import { signOut } from "@/lib/auth/actions";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, type NavSection } from "./NavLinks";
import { ProductName } from "./ProductName";

const navigation = (unread: number): NavSection[] => [
  {
    links: [
      { href: "/", label: "Overview" },
      {
        href: "/messages",
        label: "Messages",
        mark: unread ? { count: unread, meaning: "unread" } : undefined,
      },
    ],
  },
  ...sections.map((section) => ({
    title: section.title,
    links: section.resources.map((resource) => ({
      href: `/content/${resource.slug}`,
      label: resource.title,
    })),
  })),
  {
    title: "Settings",
    links: settingForms.map((setting) => ({
      href: `/settings/${setting.slug}`,
      label: setting.title,
    })),
  },
];

function Account({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t px-5 py-3">
      <p className="min-w-0 truncate text-sm">{name}</p>
      <form action={signOut}>
        <Button type="submit" variant="ghost" className="h-11 md:h-8">
          Sign out
        </Button>
      </form>
    </div>
  );
}

export function Shell({
  name,
  unread,
  children,
}: {
  name: string;
  /* messages not yet opened */
  unread: number;
  children: React.ReactNode;
}) {
  const nav = navigation(unread);
  const account = <Account name={name} />;

  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[14.5rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col border-r md:flex">
        <div className="flex items-center justify-between gap-2 py-4 pl-5 pr-3">
          <ProductName />
          <AnimatedThemeToggler />
        </div>
        <nav aria-label="Content" className="flex-1 overflow-y-auto px-3 pb-4">
          <NavLinks sections={nav} />
        </nav>
        {account}
      </aside>
      <header className="bg-background sticky top-0 z-40 flex items-center justify-between border-b py-2 pl-4 pr-2 md:hidden">
        <ProductName />
        <div className="flex items-center">
          <AnimatedThemeToggler />
          <MobileMenu sections={nav} account={account} />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="min-w-0 outline-none">
        {/* wider when a screen holds writing and its preview */}
        <div className="xl:has-data-wide:max-w-6xl max-w-3xl px-4 py-6 md:px-10 md:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}

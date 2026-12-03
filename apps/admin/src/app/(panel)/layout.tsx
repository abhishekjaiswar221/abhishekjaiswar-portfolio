import { Shell } from "@/components/shell/Shell";
import { requireAdmin } from "@/lib/auth/dal";
import { countMessages } from "@/lib/content/messages";
import { getDb } from "@/lib/db";

export default async function PanelLayout({ children }: LayoutProps<"/">) {
  const user = await requireAdmin();
  const { unread } = await countMessages(getDb());
  return (
    <Shell
      user={user}
      unread={unread}
      siteUrl={process.env.SITE_URL?.trim() || undefined}
    >
      {children}
    </Shell>
  );
}

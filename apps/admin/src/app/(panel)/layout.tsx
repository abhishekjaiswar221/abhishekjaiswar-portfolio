import { Shell } from "@/components/shell/Shell";
import { requireAdmin } from "@/lib/auth/dal";
import { countMessages } from "@/lib/content/messages";
import { getDb } from "@/lib/db";

export default async function PanelLayout({ children }: LayoutProps<"/">) {
  const admin = await requireAdmin();
  const { unread } = await countMessages(getDb());
  return (
    <Shell name={admin.name} unread={unread}>
      {children}
    </Shell>
  );
}

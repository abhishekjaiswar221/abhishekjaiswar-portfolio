import { Shell } from "@/components/shell/Shell";
import { requireAdmin } from "@/lib/auth/dal";
import { countMessages } from "@/lib/content/messages";
import { getDb } from "@/lib/db";
import { getAvatar } from "@/lib/profile";

export default async function PanelLayout({ children }: LayoutProps<"/">) {
  const user = await requireAdmin();
  const [{ unread }, avatar] = await Promise.all([
    countMessages(getDb()),
    getAvatar(),
  ]);
  return (
    <Shell
      user={user}
      photo={avatar.show === "photo" ? avatar.photo : undefined}
      unread={unread}
      siteUrl={process.env.SITE_URL?.trim() || undefined}
    >
      {children}
    </Shell>
  );
}

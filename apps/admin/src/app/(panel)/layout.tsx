import { Shell } from "@/components/shell/Shell";
import { requireAdmin } from "@/lib/auth/dal";

export default async function PanelLayout({ children }: LayoutProps<"/">) {
  const admin = await requireAdmin();
  return <Shell name={admin.name}>{children}</Shell>;
}

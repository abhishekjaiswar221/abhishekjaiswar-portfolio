/* One icon for each screen, found by its address */
import {
  AtSignIcon,
  BookMarkedIcon,
  BriefcaseIcon,
  CalendarRangeIcon,
  FileIcon,
  FolderKanbanIcon,
  FootprintsIcon,
  HandshakeIcon,
  ImageIcon,
  InboxIcon,
  LayoutDashboardIcon,
  Link2Icon,
  ListOrderedIcon,
  MapPinIcon,
  MusicIcon,
  NotebookPenIcon,
  PackageIcon,
  PanelBottomIcon,
  QuoteIcon,
  SparklesIcon,
  TvIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  "/": LayoutDashboardIcon,
  "/messages": InboxIcon,
  "/content/projects": FolderKanbanIcon,
  "/content/repos": BookMarkedIcon,
  "/content/products": PackageIcon,
  "/content/services": HandshakeIcon,
  "/content/process": ListOrderedIcon,
  "/content/testimonials": QuoteIcon,
  "/content/experience": BriefcaseIcon,
  "/content/tools": WrenchIcon,
  "/content/notes": NotebookPenIcon,
  "/content/photos": ImageIcon,
  "/content/watching": TvIcon,
  "/content/pins": MapPinIcon,
  "/content/socials": AtSignIcon,
  "/content/links": Link2Icon,
  "/settings/hero": SparklesIcon,
  "/settings/site": PanelBottomIcon,
  "/settings/listening": MusicIcon,
  "/settings/running": FootprintsIcon,
  "/settings/timeline": CalendarRangeIcon,
};

export function NavIcon({
  href,
  className,
}: {
  href: string;
  className?: string;
}) {
  const Icon = icons[href] ?? FileIcon;
  return <Icon aria-hidden="true" className={className} />;
}

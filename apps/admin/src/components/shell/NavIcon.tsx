/* One icon for each screen, found by its address, in its group's colour */
import { cn } from "cn";
import {
  AtSignIcon,
  BookMarkedIcon,
  BriefcaseIcon,
  CalendarRangeIcon,
  CircleUserIcon,
  EyeIcon,
  FileIcon,
  FileXIcon,
  FolderKanbanIcon,
  FootprintsIcon,
  GitCommitHorizontalIcon,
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

const icons: Record<string, [LucideIcon, string]> = {
  "/": [LayoutDashboardIcon, "text-tone-home"],
  "/messages": [InboxIcon, "text-tone-home"],
  "/content/projects": [FolderKanbanIcon, "text-tone-work"],
  "/content/repos": [BookMarkedIcon, "text-tone-work"],
  "/content/products": [PackageIcon, "text-tone-work"],
  "/content/services": [HandshakeIcon, "text-tone-work"],
  "/content/process": [ListOrderedIcon, "text-tone-work"],
  "/content/testimonials": [QuoteIcon, "text-tone-work"],
  "/content/experience": [BriefcaseIcon, "text-tone-work"],
  "/content/tools": [WrenchIcon, "text-tone-work"],
  "/content/notes": [NotebookPenIcon, "text-tone-writing"],
  "/content/photos": [ImageIcon, "text-tone-life"],
  "/content/watching": [TvIcon, "text-tone-life"],
  "/content/pins": [MapPinIcon, "text-tone-life"],
  "/content/socials": [AtSignIcon, "text-tone-site"],
  "/content/links": [Link2Icon, "text-tone-site"],
  "/settings/hero": [SparklesIcon, "text-tone-settings"],
  "/settings/site": [PanelBottomIcon, "text-tone-settings"],
  "/settings/avatar": [CircleUserIcon, "text-tone-settings"],
  "/settings/sections": [EyeIcon, "text-tone-settings"],
  "/settings/listening": [MusicIcon, "text-tone-settings"],
  "/settings/running": [FootprintsIcon, "text-tone-settings"],
  "/settings/github": [GitCommitHorizontalIcon, "text-tone-settings"],
  "/settings/timeline": [CalendarRangeIcon, "text-tone-settings"],
  "/files": [FileXIcon, "text-tone-settings"],
};

export function NavIcon({
  href,
  className,
}: {
  href: string;
  className?: string;
}) {
  const [Icon, tone] = icons[href] ?? [FileIcon, ""];
  return <Icon aria-hidden="true" className={cn(tone, className)} />;
}

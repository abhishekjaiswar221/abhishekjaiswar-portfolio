/* Every screen the admin has, in the order the sidebar lists them */
import { sections } from "@/lib/content/resources";
import { settingForms } from "@/lib/content/settings";

export type NavSection = {
  title?: string;
  links: {
    href: string;
    label: string;
    /* what one entry is called, where entries can be added */
    noun?: string;
    /* a number waiting for attention */
    mark?: { count: number; meaning: string };
  }[];
};

export const navigation = (unread: number): NavSection[] => [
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
      noun: resource.noun,
    })),
  })),
  {
    title: "Settings",
    links: [
      ...settingForms.map((setting) => ({
        href: `/settings/${setting.slug}`,
        label: setting.title,
      })),
      { href: "/files", label: "Unused files" },
    ],
  },
];

export const isCurrent = (href: string, pathname: string) =>
  href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);

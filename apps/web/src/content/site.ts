/* Site-wide facts. Static for now; these move to the admin-managed database
   once it exists, so keep the shapes plain. */

export type Social = { label: string; href: string };

export const socials: Social[] = [
  { label: "GitHub", href: "https://github.com/abhishekjaiswar221" },
  { label: "LinkedIn", href: "https://linkedin.com/in/abhishekjai221" },
  { label: "X", href: "https://x.com/abhishekjai221" },
];

export const footerLine = "kept in Pune, one page at a time";

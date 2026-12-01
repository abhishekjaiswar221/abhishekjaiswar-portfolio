/* Site-wide facts. Static for now; these move to the admin-managed database
   once it exists, so keep the shapes plain. */

export type Social = { label: string; href: string };

export const socials: Social[] = [
  { label: "GitHub", href: "https://github.com/abhishekjaiswar221" },
  { label: "LinkedIn", href: "https://linkedin.com/in/abhishekjai221" },
  { label: "X", href: "https://x.com/abhishekjai221" },
];

export const footerLine = "kept in Pune, one page at a time";

/* Placeholder address from the design; replace with the real inbox. */
export const contactEmail = "hello@abhishekjaiswar.dev";

/* No booking page yet (Cal.com is planned), so "book a call" opens an email. */
export const bookCallHref = `mailto:${contactEmail}?subject=${encodeURIComponent("Book a 30-min call")}`;

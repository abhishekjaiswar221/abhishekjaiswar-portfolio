/* No booking page yet (Cal.com is planned), so "book a call" opens an email. */
export const bookCallHref = (email: string) =>
  `mailto:${email}?subject=${encodeURIComponent("Book a 30-min call")}`;

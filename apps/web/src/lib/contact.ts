/* Contact form rules, kept free of DOM code so the server action that sends the
   message (Resend + DB, later) can run the same checks. */

export type ContactValues = { name: string; email: string; project: string };
export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const CONTACT_FIELDS: ContactField[] = ["name", "email", "project"];

const EMAIL_RE =
  /^(?!.*\.\.)[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export function validateContact(v: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!v.name.trim()) errors.name = "Tell me what to call you.";
  if (!EMAIL_RE.test(v.email.trim()))
    errors.email = "That email doesn’t look right.";
  if (!v.project.trim()) errors.project = "A sentence or two is plenty.";
  return errors;
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? "";
}

/* Contact form rules, kept free of DOM code so the form and the server action
   that saves the message run the same checks. */

export type ContactValues = { name: string; email: string; project: string };
export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const CONTACT_FIELDS: ContactField[] = ["name", "email", "project"];

export const CONTACT_LIMITS: Record<ContactField, number> = {
  name: 100,
  email: 254,
  project: 5000,
};

/* a field people never see, so only a script fills it in */
export const TRAP_FIELD = "website";

export type ContactResult =
  | { status: "sent" }
  | { status: "invalid"; errors: ContactErrors }
  /* too many messages in a short time */
  | { status: "limited" }
  | { status: "failed" };

const EMAIL_RE =
  /^(?!.*\.\.)[^\s@]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export function validateContact(v: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!v.name.trim()) errors.name = "Tell me what to call you.";
  if (!EMAIL_RE.test(v.email.trim()))
    errors.email = "That email doesn’t look right.";
  if (!v.project.trim()) errors.project = "A sentence or two is plenty.";
  for (const field of CONTACT_FIELDS) {
    if (v[field].trim().length > CONTACT_LIMITS[field]) {
      errors[field] = `Keep this under ${CONTACT_LIMITS[field]} characters.`;
    }
  }
  return errors;
}

/* anything can be posted to the server action, so every field is read as if it
   might be missing or not text at all */
export function readContact(data: FormData): ContactValues {
  const read = (field: ContactField) => {
    const value = data.get(field);
    /* Postgres cannot store a null character */
    return typeof value === "string" ? value.replaceAll("\0", "").trim() : "";
  };
  return {
    name: read("name"),
    email: read("email"),
    project: read("project"),
  };
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? "";
}

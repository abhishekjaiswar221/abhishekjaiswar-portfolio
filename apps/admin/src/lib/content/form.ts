/* Between a row, the form that edits it, and what the form sends back */
import type { z } from "zod";
import type { Field, FormValues } from "./fields";
import type { Row } from "./resource";

export function readForm(fields: readonly Field[], data: FormData) {
  const values: FormValues = {};
  for (const { name } of fields) {
    const value = data.get(name);
    /* forms send CRLF line breaks */
    values[name] =
      typeof value === "string" ? value.replace(/\r\n/g, "\n") : "";
  }
  return values;
}

export function toFormValues(fields: readonly Field[], row: Row) {
  const values: FormValues = {};
  for (const field of fields) {
    const value = row[field.name];
    if (field.kind === "checkbox") {
      values[field.name] = value ? "on" : "";
    } else if (Array.isArray(value)) {
      values[field.name] = value.join(field.kind === "lines" ? "\n" : ", ");
    } else {
      values[field.name] = value == null ? "" : String(value);
    }
  }
  return values;
}

/* the first message for each field */
export function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const name = String(issue.path[0] ?? "");
    errors[name] ??= issue.message;
  }
  return errors;
}

/* a row id from a URL or a form */
export function parseId(value: unknown) {
  const digits = String(value);
  return /^[1-9]\d{0,8}$/.test(digits) ? Number(digits) : null;
}

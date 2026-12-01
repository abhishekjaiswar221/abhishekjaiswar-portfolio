/* What a form shows for each column. Plain data, so client components can
   receive it. */
export type Option = { value: string; label: string };

type Base = {
  /* the column and schema key */
  name: string;
  label: string;
  help?: string;
  optional?: boolean;
};

export type Field = Base &
  (
    | { kind: "text" | "number" | "date" | "url" | "colour" | "list" }
    | { kind: "textarea" | "lines"; rows?: number }
    | { kind: "select"; options: readonly Option[] }
    | { kind: "checkbox" }
  );

export type FormValues = Record<string, string>;

export type FormState = {
  errors?: Record<string, string>;
  /* a problem that belongs to no single field */
  message?: string;
  /* what was typed, so a rejected form keeps it */
  values?: FormValues;
};

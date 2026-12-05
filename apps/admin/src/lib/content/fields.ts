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
    | { kind: "text" | "date" | "url" | "colour" | "list" }
    /* `signed` for values that can be below zero */
    | { kind: "number"; signed?: boolean }
    | { kind: "textarea" | "lines"; rows?: number }
    /* long writing, with a preview beside it */
    | { kind: "markdown" }
    | { kind: "select"; options: readonly Option[] }
    | { kind: "checkbox" }
    /* a switch for whether part of the website is shown */
    | { kind: "shown" }
    /* an image's address, with a button that uploads one */
    | { kind: "image" }
    /* the profile picture's address; an upload also makes the site's icon */
    | { kind: "portrait" }
    /* an MP3's address, with a button that uploads one */
    | { kind: "audio" }
  );

export type FormValues = Record<string, string>;

export type FormState = {
  errors?: Record<string, string>;
  /* a problem that belongs to no single field */
  message?: string;
  /* good news from a form that stays on screen */
  notice?: string;
  /* what was typed, so a rejected form keeps it */
  values?: FormValues;
};

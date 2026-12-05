import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Field, FormState } from "@/lib/content/fields";
import { AudioField } from "./AudioField";
import { ImageField } from "./ImageField";
import { MarkdownField } from "./MarkdownField";
import { ShownField } from "./ShownField";

const height = "h-11 sm:h-9";

function control(
  field: Field,
  value: string,
  shared: {
    id: string;
    name: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  },
  attempt: FormState,
) {
  switch (field.kind) {
    case "markdown":
      return <MarkdownField {...shared} value={value} attempt={attempt} />;
    case "image":
      return <ImageField {...shared} value={value} />;
    case "audio":
      return <AudioField {...shared} value={value} />;
    case "shown":
      return <ShownField {...shared} defaultShown={value === "on"} />;
    case "textarea":
    case "lines": {
      const rows = field.rows ?? 4;
      return (
        <Textarea
          {...shared}
          defaultValue={value}
          rows={rows}
          /* one value per line: not prose to spell-check */
          spellCheck={field.kind === "lines" ? false : undefined}
          style={{ minHeight: `${rows * 1.5 + 1}rem` }}
        />
      );
    }
    case "select":
      return (
        <NativeSelect
          {...shared}
          defaultValue={value || field.options[0]?.value}
          className="*:[select]:h-11 sm:*:[select]:h-9 w-full"
        >
          {field.options.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      );
    case "date":
      return (
        <Input
          {...shared}
          type="date"
          defaultValue={value}
          className={`${height} sm:w-48`}
        />
      );
    case "number":
      return (
        <Input
          {...shared}
          /* phone number pads have no minus key */
          inputMode={field.signed ? "text" : "decimal"}
          defaultValue={value}
          className={`${height} tabular-nums sm:w-48 sm:max-w-full`}
        />
      );
    default:
      return (
        <Input
          {...shared}
          inputMode={field.kind === "url" ? "url" : undefined}
          autoCapitalize={field.kind === "url" ? "none" : undefined}
          spellCheck={field.kind === "url" ? false : undefined}
          defaultValue={value}
          className={height}
        />
      );
  }
}

/* across a whole page, numbers and one-line fields share rows; long writing,
   uploads and tickboxes take a row each */
function share(kind: Field["kind"]) {
  if (kind === "number") return "min-w-0 max-w-48 flex-1 basis-28";
  if (["text", "url", "list", "date", "colour", "select"].includes(kind))
    return "min-w-0 flex-1 basis-80";
  return "basis-full";
}

export function FieldControl({
  field,
  value,
  attempt,
  wide = false,
}: {
  field: Field;
  value: string;
  /* what the server last sent back, with any errors */
  attempt: FormState;
  /* in a form laid out across a whole page */
  wide?: boolean;
}) {
  const error = attempt.errors?.[field.name];
  const id = `field-${field.name}`;
  const help = field.help ? `${id}-help` : undefined;
  const wrong = error ? `${id}-error` : undefined;
  const shared = {
    id,
    name: field.name,
    "aria-invalid": Boolean(error),
    "aria-describedby": [wrong, help].filter(Boolean).join(" ") || undefined,
  };
  const isCheckbox = field.kind === "checkbox";

  return (
    /* otherwise only long writing uses the whole width of a wide screen */
    <div
      className={`space-y-1.5 ${wide ? share(field.kind) : field.kind === "markdown" ? "" : "max-w-2xl"}`}
    >
      {isCheckbox ? (
        <div className="flex min-h-11 items-center gap-2.5 sm:min-h-9">
          <Checkbox {...shared} defaultChecked={value === "on"} />
          <Label htmlFor={id}>{field.label}</Label>
        </div>
      ) : (
        <>
          <Label htmlFor={id}>
            {field.label}
            {field.optional && (
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            )}
          </Label>
          {control(field, value, shared, attempt)}
        </>
      )}
      {error && (
        <p id={wrong} className="text-destructive text-[0.8125rem]">
          {error}
        </p>
      )}
      {field.help && (
        <p id={help} className="text-muted-foreground text-[0.8125rem]">
          {field.help}
        </p>
      )}
    </div>
  );
}

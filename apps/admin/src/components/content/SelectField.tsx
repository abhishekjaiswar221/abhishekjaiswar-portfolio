"use client";

/* A choice from a short list, drawn in the admin's own style: the browser's
   list ignores it. */
import { useRef } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Option } from "@/lib/content/fields";

export function SelectField({
  name,
  value,
  options,
  ...shared
}: {
  value: string;
  options: readonly Option[];
  id: string;
  name: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}) {
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <Select
      name={name}
      defaultValue={value || options[0]?.value}
      /* tells the form something changed */
      onValueChange={() =>
        trigger.current?.dispatchEvent(new Event("input", { bubbles: true }))
      }
    >
      <SelectTrigger {...shared} ref={trigger} className="h-11 sm:h-9">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

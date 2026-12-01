"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CONTACT_FIELDS,
  firstName,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "@/lib/contact";

/* Sending is mocked, as in the design: the form validates, waits briefly and
   shows the thank-you. The real send (server action, Resend, saved to the DB)
   arrives with the backend. */
const MOCK_DELAY = 600;

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => {
    if (sentTo) successRef.current?.focus();
  }, [sentTo]);

  const clearError = (field: ContactField) => {
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const values = Object.fromEntries(
      CONTACT_FIELDS.map((k) => [k, String(data.get(k) ?? "")]),
    ) as ContactValues;
    const next = validateContact(values);
    setErrors(next);
    const firstBad = CONTACT_FIELDS.find((k) => next[k]);
    if (firstBad) {
      formRef.current
        ?.querySelector<HTMLElement>(`[name="${firstBad}"]`)
        ?.focus();
      return;
    }
    setBusy(true);
    setTimeout(() => setSentTo(firstName(values.name)), MOCK_DELAY);
  };

  const fieldProps = (field: ContactField) => ({
    id: `cf-${field}`,
    name: field,
    "aria-describedby": `cf-${field}-err`,
    "aria-invalid": errors[field] ? true : undefined,
    onInput: () => clearError(field),
  });

  const errorFor = (field: ContactField) => (
    <p className="field-error" id={`cf-${field}-err`}>
      {errors[field]}
    </p>
  );

  /* The reveal adds `is-in` to its element. React rewrites the form's className
     when it is sent, which would drop that class and fade the form out, so the
     reveal sits on a wrapper whose className never changes. */
  return (
    <div data-reveal>
      <form
        ref={formRef}
        className={
          sentTo ? "contact-form paper-card is-sent" : "contact-form paper-card"
        }
        noValidate
        onSubmit={onSubmit}
      >
        <div className="form-fields">
          <div className="field">
            <label htmlFor="cf-name">Name</label>
            <input type="text" autoComplete="name" {...fieldProps("name")} />
            {errorFor("name")}
          </div>
          <div className="field">
            <label htmlFor="cf-email">Email</label>
            <input type="email" autoComplete="email" {...fieldProps("email")} />
            {errorFor("email")}
          </div>
          <div className="field field--wide">
            <label htmlFor="cf-project">What are you building?</label>
            <textarea
              rows={4}
              placeholder="A booking tool for clinics, an internal dashboard…"
              {...fieldProps("project")}
            />
            {errorFor("project")}
          </div>
        </div>
        <div className="form-actions">
          <button
            className="btn btn--primary"
            type="submit"
            disabled={busy}
            aria-busy={busy && !sentTo ? true : undefined}
          >
            Send message →
          </button>
          <p className="mono form-note">no newsletter, no spam</p>
        </div>
        <div
          ref={successRef}
          className="form-success"
          role="status"
          tabIndex={-1}
          hidden={!sentTo}
        >
          <p className="form-success-title">
            {sentTo ? `Thanks, ${sentTo}. Message received.` : ""}
          </p>
          <p>I&apos;ll reply from my own inbox.</p>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  firstName,
  readContact,
  TRAP_FIELD,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactResult,
} from "@/lib/contact";
import { sendEnquiry } from "@/lib/contact-action";
import { clearDraft, readDraft, saveDraft } from "@/lib/contact-draft";

export function ContactForm({ contactEmail }: { contactEmail: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const [problem, setProblem] = useState<"limited" | "failed" | null>(null);

  /* puts back what was typed before a refresh or a look at another page */
  useEffect(() => {
    for (const [name, value] of Object.entries(readDraft())) {
      const field = formRef.current?.querySelector<
        HTMLInputElement | HTMLTextAreaElement
      >(`[name="${name}"]`);
      if (field && !field.value) field.value = value;
    }
  }, []);

  useEffect(() => {
    if (sentTo) successRef.current?.focus();
  }, [sentTo]);

  const clearError = (field: ContactField) => {
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  /* marks the wrong fields and moves to the first; false when all are fine */
  const showErrors = (next: ContactErrors) => {
    setErrors(next);
    const firstBad = CONTACT_FIELDS.find((k) => next[k]);
    if (!firstBad) return false;
    formRef.current
      ?.querySelector<HTMLElement>(`[name="${firstBad}"]`)
      ?.focus();
    return true;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const values = readContact(data);
    if (showErrors(validateContact(values))) return;
    setBusy(true);
    setProblem(null);
    let result: ContactResult;
    try {
      result = await sendEnquiry(data);
    } catch {
      /* offline, or the server could not be reached */
      result = { status: "failed" };
    }
    if (result.status === "sent") {
      clearDraft();
      setSentTo(firstName(values.name));
      return;
    }
    setBusy(false);
    if (result.status === "invalid") showErrors(result.errors);
    else setProblem(result.status);
  };

  const fieldProps = (field: ContactField) => ({
    id: `cf-${field}`,
    name: field,
    maxLength: CONTACT_LIMITS[field],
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
        onInput={(e) => saveDraft(new FormData(e.currentTarget))}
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
          <div className="field-trap" aria-hidden="true">
            <label htmlFor="cf-website">Leave this empty</label>
            <input
              id="cf-website"
              type="text"
              name={TRAP_FIELD}
              tabIndex={-1}
              autoComplete="off"
            />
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
          {/* always here, so screen readers notice when the text arrives */}
          <p className="field-error form-problem" role="alert">
            {problem && (
              <>
                {problem === "limited"
                  ? "That’s a lot of messages in a short time. Try again later"
                  : "That didn’t send. Try again"}
                {contactEmail && (
                  <>
                    , or write to{" "}
                    <a className="link" href={`mailto:${contactEmail}`}>
                      {contactEmail}
                    </a>
                  </>
                )}
                .
              </>
            )}
          </p>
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

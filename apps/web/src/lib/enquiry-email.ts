/* Emails an enquiry through a Google Apps Script web app, which needs no domain
   of our own. The script is in docs/apps-script/contact-email.gs. Server only:
   it sends the secret the script checks. */
import type { ContactValues } from "./contact";

/* Never throws: the enquiry is already saved. With neither variable set, the
   admin's inbox is the only place it shows. */
export async function emailEnquiry(values: ContactValues): Promise<void> {
  const url = process.env.CONTACT_EMAIL_URL?.trim();
  const secret = process.env.CONTACT_EMAIL_SECRET?.trim();
  if (!url && !secret) return;
  try {
    if (!url || !secret) {
      throw new Error(
        "CONTACT_EMAIL_URL and CONTACT_EMAIL_SECRET must both be set.",
      );
    }
    /* Apps Script answers with a redirect to the result, which fetch follows */
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret, ...values }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    /* the script answers 200 even when it refuses, so read what it says */
    const answer = (await response.json()) as { ok?: boolean };
    if (!response.ok || answer.ok !== true) {
      throw new Error(`The script did not send it (${response.status}).`);
    }
  } catch (error) {
    console.error("An enquiry was saved but not emailed:", error);
  }
}

"use server";

/* Anyone can POST to a server action, so everything it receives is untrusted. */
import { after } from "next/server";
import {
  readContact,
  TRAP_FIELD,
  validateContact,
  type ContactResult,
} from "./contact";
import { getDb } from "./data";
import { saveEnquiry } from "./enquiries";
import { emailEnquiry } from "./enquiry-email";

export async function sendEnquiry(data: FormData): Promise<ContactResult> {
  /* a script that filled the hidden field is told it worked */
  if (data.get(TRAP_FIELD)) return { status: "sent" };

  const values = readContact(data);
  const errors = validateContact(values);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  try {
    const outcome = await saveEnquiry(getDb(), values);
    if (outcome === "limited") return { status: "limited" };
    /* the visitor does not wait for the email */
    if (outcome === "saved") after(() => emailEnquiry(values));
    return { status: "sent" };
  } catch (error) {
    console.error("An enquiry could not be saved:", error);
    return { status: "failed" };
  }
}

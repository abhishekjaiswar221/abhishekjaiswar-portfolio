/* First-time content: words from clients. PLACEHOLDERS from the design: the
   names and companies are invented and must be replaced in the admin with real,
   approved quotes before launch. */
import type { Testimonial } from "../../src/lib/data/types";

export const testimonials: Testimonial[] = [
  {
    quote:
      "Abhishek took a messy idea and a Google Sheet and turned it into the tool my whole team uses every morning. He asked better questions than we did.",
    name: "Riya Sharma",
    role: "founder · Placeholder Labs",
  },
  {
    quote: "Clear estimates, weekly demos, no surprises on the invoice. Rare.",
    name: "Arjun Kapoor",
    role: "ops lead · Placeholder Travels",
  },
  {
    quote: "Our store finally feels fast, and I can update it myself.",
    name: "Neha Mehta",
    role: "owner · Placeholder Clothing Co.",
  },
];

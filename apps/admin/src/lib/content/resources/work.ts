import { processSteps, services, testimonials } from "@repo/db";
import {
  processStepSchema,
  serviceSchema,
  testimonialSchema,
} from "@repo/validators";
import { defineResource } from "../resource";

export const servicesResource = defineResource({
  slug: "services",
  title: "Services",
  noun: "service",
  place: "Home page, in this order",
  table: services,
  schema: serviceSchema,
  fields: [
    { name: "title", label: "Title", kind: "text" },
    { name: "text", label: "Description", kind: "textarea", rows: 4 },
  ],
  summary: (row) => ({ title: row.title, detail: row.text }),
});

export const processResource = defineResource({
  slug: "process",
  title: "Process",
  noun: "step",
  place: "How a project runs, on the home page",
  table: processSteps,
  schema: processStepSchema,
  fields: [
    { name: "title", label: "Title", kind: "text" },
    { name: "text", label: "Description", kind: "textarea", rows: 4 },
  ],
  summary: (row) => ({ title: row.title, detail: row.text }),
});

export const testimonialsResource = defineResource({
  slug: "testimonials",
  title: "Testimonials",
  noun: "testimonial",
  place: "Home page, in this order",
  table: testimonials,
  schema: testimonialSchema,
  fields: [
    {
      name: "quote",
      label: "Quote",
      kind: "textarea",
      rows: 5,
      help: "Without quotation marks; the site adds them.",
    },
    { name: "name", label: "Name", kind: "text" },
    {
      name: "role",
      label: "Role",
      kind: "text",
      help: "Their title and company.",
    },
  ],
  summary: (row) => ({ title: row.name, detail: row.quote }),
});

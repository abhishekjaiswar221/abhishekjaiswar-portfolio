import {
  jobs,
  processSteps,
  products,
  projects,
  repos,
  services,
  testimonials,
  tools,
} from "@repo/db";
import {
  jobSchema,
  processStepSchema,
  productSchema,
  projectSchema,
  repoSchema,
  serviceSchema,
  testimonialSchema,
  toolSchema,
} from "@repo/validators";
import { asc, desc } from "drizzle-orm";
import { formatMonth } from "@/lib/format";
import type { Option } from "../fields";
import { defineResource } from "../resource";

/* an option per stored value, worded the same way */
const options = (...values: string[]): Option[] =>
  values.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  }));

export const projectsResource = defineResource({
  slug: "projects",
  title: "Projects",
  noun: "project",
  place: "Home page, highest entry number first",
  table: projects,
  schema: projectSchema,
  sort: [desc(projects.no)],
  taken: { projects_no_unique: "no" },
  fields: [
    { name: "title", label: "Title", kind: "text" },
    {
      name: "no",
      label: "Entry number",
      kind: "number",
      help: "Printed on the card. The highest is shown first.",
    },
    {
      name: "date",
      label: "Date",
      kind: "date",
      help: "The site shows the month and year.",
    },
    {
      name: "status",
      label: "Status",
      kind: "select",
      options: options("live", "shipping", "archived"),
    },
    {
      name: "outcomeValue",
      label: "Outcome number",
      kind: "number",
      help: "Counts up on the page, for example 40.",
    },
    {
      name: "outcomeSuffix",
      label: "Number suffix",
      kind: "text",
      optional: true,
      help: "Printed right after the number, such as % or +.",
    },
    {
      name: "outcomeText",
      label: "Outcome",
      kind: "text",
      help: "Finishes the line: less manual ops work.",
    },
    {
      name: "stack",
      label: "Stack",
      kind: "list",
      help: "Separate with commas.",
    },
    {
      name: "shot",
      label: "Screenshot",
      kind: "url",
      help: "A .webp image: a path such as /img/name.webp, or an https:// address.",
    },
    { name: "siteUrl", label: "Live site", kind: "url", optional: true },
    { name: "codeUrl", label: "Source code", kind: "url", optional: true },
  ],
  summary: (row) => ({
    title: row.title,
    detail: `Entry ${row.no}, ${formatMonth(row.date)}`,
    tag: row.status,
  }),
});

export const reposResource = defineResource({
  slug: "repos",
  title: "Repos",
  noun: "repo",
  place: "Projects page, latest push first",
  table: repos,
  schema: repoSchema,
  sort: [desc(repos.pushedOn), asc(repos.name)],
  taken: { repos_name_unique: "name" },
  fields: [
    { name: "name", label: "Name", kind: "text" },
    { name: "description", label: "Description", kind: "textarea", rows: 3 },
    {
      name: "kind",
      label: "Kind",
      kind: "select",
      options: [
        { value: "client", label: "Client work" },
        { value: "product", label: "Product" },
        { value: "tool", label: "Tool" },
      ],
    },
    { name: "language", label: "Main language", kind: "text" },
    {
      name: "topics",
      label: "Topics",
      kind: "list",
      optional: true,
      help: "Separate with commas.",
    },
    {
      name: "stars",
      label: "Stars",
      kind: "number",
      optional: true,
      help: "Leave empty for a private repo, and leave its code link empty too.",
    },
    { name: "pushedOn", label: "Last push", kind: "date" },
    { name: "homepage", label: "Live site", kind: "url", optional: true },
    { name: "codeUrl", label: "Source code", kind: "url", optional: true },
    { name: "archived", label: "Archived", kind: "checkbox" },
  ],
  summary: (row) => ({
    title: row.name,
    detail: row.description,
    tag: row.archived ? "archived" : row.kind,
  }),
});

export const productsResource = defineResource({
  slug: "products",
  title: "Products",
  noun: "product",
  place: "Home page, in this order",
  table: products,
  schema: productSchema,
  fields: [
    { name: "name", label: "Name", kind: "text" },
    {
      name: "years",
      label: "Years",
      kind: "text",
      help: "As the site shows them, such as 2025 → now.",
    },
    { name: "blurb", label: "Description", kind: "textarea", rows: 3 },
    {
      name: "status",
      label: "Status",
      kind: "select",
      options: options("live", "archived"),
    },
  ],
  summary: (row) => ({ title: row.name, detail: row.blurb, tag: row.status }),
});

export const jobsResource = defineResource({
  slug: "experience",
  title: "Experience",
  noun: "role",
  place: "Home page, in this order",
  table: jobs,
  schema: jobSchema,
  fields: [
    { name: "role", label: "Role", kind: "text" },
    { name: "org", label: "Organisation", kind: "text" },
    {
      name: "years",
      label: "Years",
      kind: "text",
      help: "As the site shows them, such as 2022 → now.",
    },
    { name: "line", label: "What you did", kind: "textarea", rows: 3 },
    {
      name: "spanFrom",
      label: "Timeline bar starts",
      kind: "number",
      help: "A year, such as 2022.",
    },
    {
      name: "spanTo",
      label: "Timeline bar ends",
      kind: "number",
      help: "The year where the bar stops. A job held only during 2022 ends at 2023.",
    },
    {
      name: "logoSrc",
      label: "Logo",
      kind: "url",
      help: "A .webp image: a path such as /img/name.webp, or an https:// address.",
    },
    {
      name: "logoWidth",
      label: "Logo width",
      kind: "number",
      help: "The size shown, in pixels.",
    },
    {
      name: "logoHeight",
      label: "Logo height",
      kind: "number",
      help: "24 matches the other logos.",
    },
  ],
  summary: (row) => ({
    title: row.role,
    detail: `${row.org}, ${row.years}`,
  }),
});

export const toolsResource = defineResource({
  slug: "tools",
  title: "Tool stack",
  noun: "tool",
  place: "Home page. Tools and their groups follow this order",
  table: tools,
  schema: toolSchema,
  taken: { tools_name_unique: "name" },
  fields: [
    { name: "name", label: "Name", kind: "text" },
    {
      name: "section",
      label: "Group",
      kind: "text",
      help: "The heading it sits under, such as build.",
    },
    {
      name: "brand",
      label: "Icon colour",
      kind: "colour",
      help: "Shown on hover, such as #3178C6.",
    },
    { name: "brandDark", label: "Icon colour in dark mode", kind: "colour" },
    {
      name: "viewBox",
      label: "Icon view box",
      kind: "text",
      help: "Usually 0 0 24 24.",
    },
    {
      name: "paths",
      label: "Icon paths",
      kind: "lines",
      rows: 6,
      help: "The d value of each SVG path, one per line. Simple Icons works well.",
    },
  ],
  summary: (row) => ({ title: row.name, tag: row.section }),
});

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

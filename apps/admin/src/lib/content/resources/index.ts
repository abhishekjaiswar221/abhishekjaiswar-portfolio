import type { Resource } from "../resource";
import { photosResource, pinsResource, watchingResource } from "./life";
import { linksResource, socialsResource } from "./site";
import { notesResource } from "./writing";
import {
  jobsResource,
  processResource,
  productsResource,
  projectsResource,
  reposResource,
  servicesResource,
  testimonialsResource,
  toolsResource,
} from "./work";

/* the order here is the order in the sidebar */
export const sections: { title: string; resources: Resource[] }[] = [
  {
    title: "Work",
    resources: [
      projectsResource,
      reposResource,
      productsResource,
      servicesResource,
      processResource,
      testimonialsResource,
      jobsResource,
      toolsResource,
    ],
  },
  {
    title: "Writing",
    resources: [notesResource],
  },
  {
    title: "Life",
    resources: [photosResource, watchingResource, pinsResource],
  },
  {
    title: "Site",
    resources: [socialsResource, linksResource],
  },
];

export const resources = sections.flatMap((section) => section.resources);

const bySlug = new Map(resources.map((resource) => [resource.slug, resource]));

/* a slug comes from a URL or a form, so it may be anything */
export const findResource = (slug: string) => bySlug.get(slug) ?? null;

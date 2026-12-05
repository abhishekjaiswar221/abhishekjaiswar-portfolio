import { FieldEntries } from "@/components/entries/FieldEntries";
import { Contact } from "@/components/contact/Contact";
import { Experience } from "@/components/experience/Experience";
import { GithubActivity } from "@/components/github/GithubActivity";
import { JsonLd } from "@/components/JsonLd";
import { Globe } from "@/components/globe/Globe";
import { Hero } from "@/components/hero/Hero";
import { Notes } from "@/components/notes/Notes";
import { OffScreen } from "@/components/offscreen/OffScreen";
import { OwnProducts } from "@/components/products/OwnProducts";
import { Services } from "@/components/services/Services";
import { Stack } from "@/components/stack/Stack";
import { Testimonials } from "@/components/testimonials/Testimonials";
import {
  getJobs,
  getPins,
  getProjects,
  getServices,
  getSettings,
} from "@/lib/data";
import { canonical } from "@/lib/seo";
import { siteUrl } from "@/lib/site-url";
import { work } from "@/lib/structured-data";
import type { Metadata } from "next";

export const metadata: Metadata = { alternates: canonical("/") };

export default async function Home() {
  const [jobs, pins, { timelineAxis, sections }, services, projects] =
    await Promise.all([
      getJobs(),
      getPins(),
      getSettings(),
      getServices(),
      getProjects(),
    ]);
  const address = siteUrl();

  return (
    <>
      <JsonLd data={address && work(address, services, projects)} />
      <Hero />
      <FieldEntries />
      <OwnProducts />
      <GithubActivity />
      <Services />
      <Testimonials />
      <Experience jobs={jobs} timelineAxis={timelineAxis} />
      <Stack />
      <OffScreen />
      {sections.globe && pins.length > 0 && <Globe pins={pins} />}
      <Notes />
      <Contact />
    </>
  );
}

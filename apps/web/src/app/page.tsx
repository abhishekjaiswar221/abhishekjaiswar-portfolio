import { FieldEntries } from "@/components/entries/FieldEntries";
import { Contact } from "@/components/contact/Contact";
import { Experience } from "@/components/experience/Experience";
import { GithubActivity } from "@/components/github/GithubActivity";
import { Globe } from "@/components/globe/Globe";
import { Hero } from "@/components/hero/Hero";
import { Notes } from "@/components/notes/Notes";
import { OffScreen } from "@/components/offscreen/OffScreen";
import { OwnProducts } from "@/components/products/OwnProducts";
import { Services } from "@/components/services/Services";
import { Stack } from "@/components/stack/Stack";
import { Testimonials } from "@/components/testimonials/Testimonials";
import { getJobs, getPins, getSettings } from "@/lib/data";

export default async function Home() {
  const [jobs, pins, { timelineAxis }] = await Promise.all([
    getJobs(),
    getPins(),
    getSettings(),
  ]);

  return (
    <>
      <Hero />
      <FieldEntries />
      <OwnProducts />
      <GithubActivity />
      <Services />
      <Testimonials />
      <Experience jobs={jobs} timelineAxis={timelineAxis} />
      <Stack />
      <OffScreen />
      {pins.length > 0 && <Globe pins={pins} />}
      <Notes />
      <Contact />
    </>
  );
}

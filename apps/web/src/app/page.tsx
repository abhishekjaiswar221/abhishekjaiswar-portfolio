import { FieldEntries } from "@/components/entries/FieldEntries";
import { Contact } from "@/components/contact/Contact";
import { Experience } from "@/components/experience/Experience";
import { Globe } from "@/components/globe/Globe";
import { Hero } from "@/components/hero/Hero";
import { Notes } from "@/components/notes/Notes";
import { OffScreen } from "@/components/offscreen/OffScreen";
import { OwnProducts } from "@/components/products/OwnProducts";
import { Services } from "@/components/services/Services";
import { Stack } from "@/components/stack/Stack";
import { Testimonials } from "@/components/testimonials/Testimonials";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <FieldEntries />
      <OwnProducts />
      <Services />
      <Testimonials />
      <Experience />
      <Stack />
      <OffScreen />
      <Globe />
      <Notes />
      <Contact />
    </main>
  );
}

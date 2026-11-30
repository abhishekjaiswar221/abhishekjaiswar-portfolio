import { FieldEntries } from "@/components/entries/FieldEntries";
import { Hero } from "@/components/hero/Hero";
import { OwnProducts } from "@/components/products/OwnProducts";
import { Services } from "@/components/services/Services";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <FieldEntries />
      <OwnProducts />
      <Services />
    </main>
  );
}

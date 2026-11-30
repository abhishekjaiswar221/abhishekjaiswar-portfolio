import { FieldEntries } from "@/components/entries/FieldEntries";
import { Hero } from "@/components/hero/Hero";
import { OwnProducts } from "@/components/products/OwnProducts";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <FieldEntries />
      <OwnProducts />
    </main>
  );
}

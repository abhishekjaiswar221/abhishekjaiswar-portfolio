import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { RepoList } from "@/components/projects/RepoList";
import { getRepos } from "@/lib/data";

const description =
  "Every project in one place: client work, my own products, and tools I made for other developers.";

export const metadata: Metadata = {
  title: "All projects",
  description,
  openGraph: { title: "All projects · Abhishek Jaiswar", description },
};

export default async function ProjectsPage() {
  const repos = await getRepos();

  return (
    <>
      <PageHead
        title={
          <>
            Every page I&apos;ve <span className="hl">filled in</span>
          </>
        }
        lede="Client work, the products I run myself, and the small things I made for other developers."
      />
      <section className="section section--tight" aria-label="All projects">
        <div className="wrap">
          <RepoList repos={repos} />
        </div>
      </section>
    </>
  );
}

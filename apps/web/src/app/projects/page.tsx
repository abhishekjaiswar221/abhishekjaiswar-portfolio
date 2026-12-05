import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { RepoList } from "@/components/projects/RepoList";
import { getRepos, getSettings } from "@/lib/data";
import { getGithubRepos } from "@/lib/github";
import { mergeRepos } from "@/lib/github/repos";
import { shareImages } from "@/lib/share-image";

const description =
  "Every project in one place: client work, my own products, and tools I made for other developers.";

export const metadata: Metadata = {
  title: "All projects",
  description,
  openGraph: {
    title: "All projects · Abhishek Jaiswar",
    description,
    images: shareImages,
  },
};

export default async function ProjectsPage() {
  const [manual, { github }] = await Promise.all([getRepos(), getSettings()]);
  const live = github.repoList ? await getGithubRepos(github) : null;
  const repos = mergeRepos(live ?? [], manual);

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
          {repos.length > 0 ? (
            <RepoList repos={repos} />
          ) : (
            <p className="lede">No projects to show yet.</p>
          )}
        </div>
      </section>
    </>
  );
}

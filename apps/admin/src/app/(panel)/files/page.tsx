import { storageFromEnv } from "@repo/storage";
import type { Metadata } from "next";
import { PageHeader } from "@/components/content/PageHeader";
import { UnusedFiles } from "@/components/content/UnusedFiles";
import { requireAdmin } from "@/lib/auth/dal";
import { surveyFiles } from "@/lib/content/files";
import { getDb } from "@/lib/db";
import { countOf, formatDate, formatSize } from "@/lib/format";

export const metadata: Metadata = { title: "Unused files" };

async function survey() {
  const storage = storageFromEnv();
  if (!storage) {
    return {
      problem:
        "Image storage is not set up. Add the R2 settings in apps/admin/.env.example.",
    };
  }
  try {
    return await surveyFiles(storage, getDb());
  } catch (error) {
    console.error("The unused files could not be checked:", error);
    return {
      problem:
        "The files couldn't be checked. Reload to try again; the server log says why.",
    };
  }
}

export default async function FilesPage() {
  await requireAdmin();
  const found = await survey();
  const title = "Unused files";

  if ("problem" in found) {
    return (
      <>
        <PageHeader title={title} />
        <p role="alert" className="rounded-lg border px-4 py-3 text-sm">
          {found.problem}
        </p>
      </>
    );
  }

  const { total, used, recent, unused } = found;
  const size = unused.reduce((sum, file) => sum + file.size, 0);

  return (
    <>
      <PageHeader
        title={title}
        note={`${countOf(total, "file")} in storage, ${used} in use`}
      />
      <p className="text-muted-foreground mb-4 max-w-prose text-sm">
        Uploads that no entry, note or setting uses.
        {unused.length > 0 && ` Together they take ${formatSize(size)}.`}
        {recent > 0 &&
          ` ${countOf(recent, "upload")} from the last day ${recent === 1 ? "is" : "are"} left out, in case a form is still unsaved.`}
      </p>
      {total > 0 && used === 0 && (
        <p
          role="alert"
          className="border-destructive text-destructive mb-4 rounded-lg border px-4 py-3 text-sm font-medium"
        >
          This database uses none of the files in storage. If it is a new or
          different database, the files may belong to the old one.
        </p>
      )}
      <UnusedFiles
        files={unused.map((file) => ({
          name: file.name,
          detail: `${formatSize(file.size)}, uploaded ${formatDate(file.uploaded)}`,
        }))}
      />
    </>
  );
}

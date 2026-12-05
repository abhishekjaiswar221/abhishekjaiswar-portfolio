import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GitHubMark } from "@/components/GitHubMark";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Button } from "@/components/ui/button";
import { signInWithGitHub } from "@/lib/auth/actions";
import { getAdmin } from "@/lib/auth/dal";
import { signInError } from "@/lib/auth/errors";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  if (await getAdmin()) redirect("/");
  const error = signInError((await searchParams).error);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center p-8">
      <AnimatedThemeToggler className="fixed right-3 top-3" />
      <h1 className="text-2xl font-semibold">Admin</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        This is the content manager for one person. Sign in with the GitHub
        account it belongs to.
      </p>
      {error && (
        <p
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive mt-4 rounded-md border p-3 text-sm"
        >
          {error}
        </p>
      )}
      <form action={signInWithGitHub} className="mt-6">
        <Button type="submit" className="h-11 w-full gap-2.5">
          <GitHubMark className="size-5" />
          Sign in with GitHub
        </Button>
      </form>
    </main>
  );
}

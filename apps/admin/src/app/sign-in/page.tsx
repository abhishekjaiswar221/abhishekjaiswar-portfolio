import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signInWithGitHub } from "@/lib/auth/actions";
import { getAdmin } from "@/lib/auth/dal";
import { signInError } from "@/lib/auth/errors";

export const metadata: Metadata = { title: "Sign in · Admin" };

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  if (await getAdmin()) redirect("/");
  const error = signInError((await searchParams).error);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center p-8">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <p className="mt-2 text-sm text-neutral-600">
        This is the content manager for one person. Sign in with the GitHub
        account it belongs to.
      </p>
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <form action={signInWithGitHub} className="mt-6">
        <button
          type="submit"
          className="w-full cursor-pointer rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-700"
        >
          Sign in with GitHub
        </button>
      </form>
    </main>
  );
}

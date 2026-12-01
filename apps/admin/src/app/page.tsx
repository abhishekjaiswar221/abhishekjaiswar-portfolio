import { signOut } from "@/lib/auth/actions";
import { requireAdmin } from "@/lib/auth/dal";

export default async function AdminHome() {
  const admin = await requireAdmin();

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Signed in as {admin.name}. Editing screens arrive feature by feature.
      </p>
      <form action={signOut} className="mt-6">
        <button
          type="submit"
          className="cursor-pointer rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-100"
        >
          Sign out
        </button>
      </form>
    </main>
  );
}

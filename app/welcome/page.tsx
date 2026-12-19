import { redirect } from "next/navigation";
import type { Metadata, Route } from "next";

import { WelcomeForm } from "@/features/welcome/welcome-form";
import { requirePageUser, safeNext } from "@/server/auth/current";
import { hasProfile } from "@/server/profile";

export const metadata: Metadata = { title: "Welcome" };

/** After signing up: year group, school and subjects. */
export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next);
  const user = await requirePageUser(`/welcome?next=${encodeURIComponent(next)}`);
  if (await hasProfile(user.id)) redirect(next as Route);
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-10">
      <WelcomeForm next={next} />
    </main>
  );
}

import { redirect } from "next/navigation";

import { getCurrentUserSafe } from "@/server/auth/current";
import { ButtonLink } from "@/ui/button";

/** Signed-out visitors see what the site is and how to get in; everyone else goes to their dashboard. */
export default async function HomePage() {
  if (await getCurrentUserSafe()) redirect("/dashboard");
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <p className="text-sm font-semibold text-accent-text">For AQA, Edexcel, OCR and Eduqas GCSEs</p>
      <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight sm:text-5xl">GCSE Spec Tracker</h1>
      <p className="mt-3 text-lg text-muted">
        Every spec point for your GCSEs in one place, with revision notes, practice papers and exam-style questions. Make a free account to get started.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <ButtonLink href="/auth/sign-up">Make an account</ButtonLink>
        <ButtonLink href="/auth/sign-in" variant="secondary">
          Sign in
        </ButtonLink>
      </div>
      <ul className="mt-10 grid gap-3 text-sm text-muted sm:grid-cols-3" aria-label="What you get">
        <li className="rounded-xl border border-line bg-surface p-4">Pick your school and we&apos;ll set up the GCSEs it offers.</li>
        <li className="rounded-xl border border-line bg-surface p-4">Revision notes for every spec point, checked before they go up.</li>
        <li className="rounded-xl border border-line bg-surface p-4">Tick off what you know and see your progress grow.</li>
      </ul>
    </main>
  );
}

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Route } from "next";
import type { ReactNode } from "react";

import { requirePageUser } from "@/server/auth/current";
import { hasProfile } from "@/server/profile";

/** Every page in this group needs a fully signed-in (verified) student who has finished the welcome page. */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const path = (await headers()).get("x-gst-path") ?? "/dashboard";
  const user = await requirePageUser(path);
  if (!(await hasProfile(user.id))) redirect(`/welcome?next=${encodeURIComponent(path)}` as Route);
  return <>{children}</>;
}

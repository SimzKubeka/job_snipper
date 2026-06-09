"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactElement } from "react";

import { createInsforgeBrowser } from "@/lib/insforge-client";
import { resetPostHog } from "@/lib/posthog-client";

export function SignOutButton(): ReactElement {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const signOut = async (): Promise<void> => {
    setIsPending(true);
    const insforge = createInsforgeBrowser();
    const { error } = await insforge.auth.signOut();

    if (error) {
      console.error("[auth/signout]", error);
    }

    await fetch("/api/auth/signout", { method: "POST" });
    resetPostHog();
    router.replace("/login");
  };

  return (
    <button
      type="button"
      onClick={() => void signOut()}
      disabled={isPending}
      className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-secondary disabled:cursor-not-allowed disabled:text-text-muted"
    >
      {isPending ? "Signing out..." : "Sign out"}
    </button>
  );
}

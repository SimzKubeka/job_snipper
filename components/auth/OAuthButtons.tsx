"use client";

import { useState, type ReactElement } from "react";

import { createInsforgeBrowser } from "@/lib/insforge-client";

type OAuthProvider = "google" | "github";

const providerLabels: Record<OAuthProvider, string> = {
  google: "Continue with Google",
  github: "Continue with GitHub",
};

const oauthProviders: OAuthProvider[] = ["google", "github"];

export function OAuthButtons(): ReactElement {
  const [pendingProvider, setPendingProvider] = useState<OAuthProvider | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const signIn = async (provider: OAuthProvider): Promise<void> => {
    setPendingProvider(provider);
    setErrorMessage(null);

    const redirectTo = `${window.location.origin}/callback`;
    const insforge = createInsforgeBrowser();
    const { error } = await insforge.auth.signInWithOAuth(provider, {
      redirectTo,
      additionalParams: provider === "google" ? { prompt: "select_account" } : undefined,
    });

    if (error) {
      console.error("[auth/oauth]", error);
      setErrorMessage("Could not start sign in. Please try again.");
      setPendingProvider(null);
    }
  };

  return (
    <div className="space-y-3">
      {oauthProviders.map((provider) => (
        <button
          key={provider}
          type="button"
          onClick={() => void signIn(provider)}
          disabled={pendingProvider !== null}
          className="flex h-11 w-full items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-medium text-text-primary shadow-sm hover:bg-surface-secondary disabled:cursor-not-allowed disabled:text-text-muted"
        >
          {pendingProvider === provider ? "Redirecting..." : providerLabels[provider]}
        </button>
      ))}
      {errorMessage ? (
        <p className="text-center text-xs font-medium text-error">{errorMessage}</p>
      ) : null}
    </div>
  );
}

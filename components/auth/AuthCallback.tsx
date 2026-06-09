"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactElement } from "react";

import { identifyPostHogUser } from "@/lib/posthog-client";

const pkceVerifierKey = "insforge_pkce_verifier";

type OAuthSuccessResponse = {
  success: true;
  data: {
    userId: string;
  };
};

function isOAuthSuccessResponse(value: unknown): value is OAuthSuccessResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "success" in value &&
    value.success === true &&
    "data" in value &&
    typeof value.data === "object" &&
    value.data !== null &&
    "userId" in value.data &&
    typeof value.data.userId === "string" &&
    value.data.userId.length > 0
  );
}

export function AuthCallback(): ReactElement {
  const router = useRouter();
  const [message, setMessage] = useState("Finishing sign in...");

  useEffect(() => {
    let isMounted = true;

    const finishAuth = async (): Promise<void> => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("insforge_code");
      const codeVerifier = window.sessionStorage.getItem(pkceVerifierKey);

      if (!isMounted) {
        return;
      }

      if (!code || !codeVerifier) {
        console.error("[auth/callback]", "Missing OAuth callback parameters");
        setMessage("Sign in could not be completed. Returning to login...");
        window.setTimeout(() => router.replace("/login"), 900);
        return;
      }

      let response: Response;

      try {
        response = await fetch("/api/auth/oauth/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, codeVerifier }),
        });
      } catch (error) {
        console.error("[auth/callback]", error);
        setMessage("Sign in could not be completed. Returning to login...");
        window.setTimeout(() => router.replace("/login"), 900);
        return;
      }

      if (!isMounted) {
        return;
      }

      if (!response.ok) {
        console.error("[auth/callback]", await response.text());
        setMessage("Sign in could not be completed. Returning to login...");
        window.setTimeout(() => router.replace("/login"), 900);
        return;
      }

      const responseBody: unknown = await response.json();

      if (isOAuthSuccessResponse(responseBody)) {
        identifyPostHogUser(responseBody.data.userId);
      }

      window.sessionStorage.removeItem(pkceVerifierKey);
      window.history.replaceState(null, "", "/callback");
      window.location.replace("/dashboard");
    };

    void finishAuth();

    return () => {
      isMounted = false;
    };
  }, [router]);

  return (
    <main className="min-h-screen bg-background px-6 py-16 text-text-primary">
      <section className="mx-auto max-w-md rounded-xl border border-border bg-surface p-6 text-center shadow-sm">
        <p className="text-base font-semibold text-text-primary">{message}</p>
      </section>
    </main>
  );
}

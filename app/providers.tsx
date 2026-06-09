"use client";

import { PostHogProvider as PHProvider } from "posthog-js/react";
import { useEffect, type ReactElement, type ReactNode } from "react";

import { initPostHog, posthog } from "@/lib/posthog-client";

import PostHogPageView from "./posthog-pageview";

type PostHogProviderProps = {
  children: ReactNode;
};

export function PostHogProvider({ children }: PostHogProviderProps): ReactElement {
  useEffect(() => {
    initPostHog();
  }, []);

  return (
    <PHProvider client={posthog}>
      <PostHogPageView />
      {children}
    </PHProvider>
  );
}

"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { usePostHog } from "posthog-js/react";
import { Suspense, useEffect, type ReactElement } from "react";

import { initPostHog } from "@/lib/posthog-client";

function PageViewTracker(): null {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const posthog = usePostHog();

  useEffect(() => {
    if (!pathname || !posthog || !initPostHog()) {
      return;
    }

    const search = searchParams.toString();
    const url = search
      ? `${window.location.origin}${pathname}?${search}`
      : `${window.location.origin}${pathname}`;

    posthog.capture("$pageview", { $current_url: url });
  }, [pathname, posthog, searchParams]);

  return null;
}

export default function PostHogPageView(): ReactElement {
  return (
    <Suspense fallback={null}>
      <PageViewTracker />
    </Suspense>
  );
}

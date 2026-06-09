import posthog from "posthog-js";

let isPostHogInitialized = false;

export function initPostHog(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  if (isPostHogInitialized) {
    return true;
  }

  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!posthogKey || !posthogHost) {
    return false;
  }

  posthog.init(posthogKey, {
    api_host: posthogHost,
    ui_host: posthogHost,
    capture_pageview: false,
    capture_pageleave: true,
  });

  isPostHogInitialized = true;
  return true;
}

export function identifyPostHogUser(userId: string): void {
  if (!initPostHog()) {
    return;
  }

  posthog.identify(userId);
}

export function resetPostHog(): void {
  if (!isPostHogInitialized) {
    return;
  }

  posthog.reset();
}

export { posthog };

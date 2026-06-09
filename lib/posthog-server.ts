import { PostHog } from "posthog-node";

type PostHogEventName =
  | "job_search_started"
  | "job_found"
  | "profile_completed"
  | "company_researched";

type PostHogEventProperties = Record<string, string | number | boolean | null>;

export function createPostHogServer(): PostHog | null {
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!posthogKey || !posthogHost) {
    return null;
  }

  return new PostHog(posthogKey, {
    host: posthogHost,
    flushAt: 1,
    flushInterval: 0,
  });
}

export async function capturePostHogEvent(
  distinctId: string,
  event: PostHogEventName,
  properties: PostHogEventProperties,
): Promise<void> {
  const posthog = createPostHogServer();

  if (!posthog) {
    return;
  }

  try {
    posthog.capture({
      distinctId,
      event,
      properties: {
        ...properties,
        userId: distinctId,
      },
    });
  } finally {
    await posthog.shutdown();
  }
}

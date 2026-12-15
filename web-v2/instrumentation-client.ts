import posthog from "posthog-js";

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

if (!projectToken) {
  if (process.env.NODE_ENV === "development") {
    throw new Error(
      "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
    );
  }
} else {
  posthog.init(projectToken, {
    /* Events go to our own domain and next.config.mjs forwards them to
       PostHog's EU servers — ad blockers drop requests to *.posthog.com, and
       would otherwise hide a large share of visits. */
    api_host: "/ingest",
    ui_host: "https://eu.posthog.com",
    /* No cookies and no localStorage: the visitor's ID lives only in memory
       for the current tab, so nothing is stored on their device and no consent
       banner is needed. The cost is that a returning visitor counts as new. */
    persistence: "memory",
    defaults: "2026-01-30",
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });
}

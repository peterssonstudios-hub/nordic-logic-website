import path from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* Next infers the workspace root from the nearest lockfile and had been
     picking one in the user's HOME directory over this project's own, which
     mis-traces the files bundled for deployment. Pinning it makes every build —
     local, CI, or Vercel — resolve the same root regardless of what lockfiles
     happen to exist above the project. */
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),
  /* PostHog through our own domain (see instrumentation-client.ts). Static
     assets and the ingest API live on different EU hosts, so the more specific
     rule comes first. PostHog's endpoints use trailing slashes, which Next
     would otherwise redirect away. */
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ];
  },
  skipTrailingSlashRedirect: true,
};

export default nextConfig;

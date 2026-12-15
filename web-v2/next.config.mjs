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
};

export default nextConfig;

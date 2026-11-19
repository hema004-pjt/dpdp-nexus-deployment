import fs from "node:fs";
import path from "node:path";

// Ensure Next.js App Router resolves to src/app instead of root-level app/ (which holds Python backend files)
const rootAppDir = path.resolve(process.cwd(), "app");
const origExistsSync = fs.existsSync;
fs.existsSync = function (p) {
  try {
    if (typeof p === "string" && path.resolve(p) === rootAppDir) {
      return false;
    }
  } catch {}
  return origExistsSync.call(fs, p);
};

/** @type {import('next').NextConfig} */
// BACKEND_INTERNAL_URL controls where Next.js rewrites /api/v1/* and /health:
//   - Local dev:  leave unset → falls back to http://127.0.0.1:8000 (local Python server)
//   - Vercel:     set BACKEND_INTERNAL_URL=https://your-service.onrender.com in Vercel env vars
//                 (replace with your actual Render service URL after Render deploys)
const BACKEND_URL = process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:8000";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: false },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${BACKEND_URL}/api/v1/:path*`,
      },
      {
        source: "/health",
        destination: `${BACKEND_URL}/health`,
      },
    ];
  },
};

export default nextConfig;

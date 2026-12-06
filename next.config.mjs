/** @type {import('next').NextConfig} */
// Hostinger subdirectory: set NEXT_PUBLIC_BASE_PATH=/shop (and rebuild).
// Local: leave unset so the app runs at http://localhost:3000
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');

const nextConfig = {
  ...(basePath ? { basePath } : {}),
  // Hostinger Next.js always publishes standalone; keep this explicit.
  output: 'standalone',
  // CORS for /api is handled dynamically in middleware.ts
  images: {
    remotePatterns: [],
    unoptimized: true,
  },
};

export default nextConfig;

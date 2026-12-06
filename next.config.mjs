/** @type {import('next').NextConfig} */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');

const nextConfig = {
  ...(basePath ? { basePath } : {}),
  output: 'standalone',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'beardmancompany.com' },
      { protocol: 'https', hostname: 'www.beardmancompany.com' },
    ],
    unoptimized: true,
  },
  async rewrites() {
    return [{ source: '/', destination: '/index.html' }];
  },
};

export default nextConfig;

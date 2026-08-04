/** @type {import('next').NextConfig} */
const nextConfig = {
  // Serve locally hosted portfolio images via Next.js Image optimisation.
  // All images live inside /public so no remote patterns are needed.
  images: {
    // Allow the built-in optimizer to serve WebP/AVIF automatically.
    formats: ['image/avif', 'image/webp'],
    // Keep device sizes lean — the grid cards are small thumbnails.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 64, 96, 128, 256],
    // Raise the minimum cache TTL to 7 days (default is 60 s).
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },

  // Compress served assets with gzip.
  compress: true,

  // Strip X-Powered-By header.
  poweredByHeader: false,

  // Enforce strict trailing-slash consistency.
  trailingSlash: false,

  // Add caching headers for static assets served from /public.
  async headers() {
    return [
      {
        // Images, fonts, and other static assets in /public
        source: '/portfolio/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/:path*\\.(ico|png|jpg|jpeg|svg|webp|avif|woff2|woff)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

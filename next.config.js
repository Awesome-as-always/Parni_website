/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
  // Disable development indicator
  devIndicators: {
    buildActivity: false,
  },
  // Enable image optimization for all domains
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.ianderrington.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ianderrington.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.vercel.app',
        pathname: '/**',
      },
    ],
    // Don't disable optimization in production as it can lead to issues
    // Instead, configure domains properly
    domains: ['localhost', 'ianderrington.com', 'www.ianderrington.com', 'vercel.app'],
  },
  
  // Pass environment variables to the client-side
  env: {
    ENABLE_LOGS: process.env.ENABLE_LOGS || 'false',
    NEXT_PUBLIC_ENABLE_LOGS: process.env.ENABLE_LOGS || 'false',
  },
  
  // Add rewrites to serve files from the docs directory
  async rewrites() {
    return [
      // Main rewrite for the docs API
      {
        source: '/docs/:path*',
        destination: '/api/docs/:path*',
      },
      // Direct section access for images
      {
        source: '/:section/images/:filename*',
        destination: '/api/docs/:section/images/:filename*',
      },
      // Handle direct image access in any section
      {
        source: '/:section/:path*/:filename.png',
        destination: '/api/docs/:section/:path*/:filename.png',
      },
      {
        source: '/:section/:path*/:filename.jpg',
        destination: '/api/docs/:section/:path*/:filename.jpg',
      },
      {
        source: '/:section/:path*/:filename.jpeg',
        destination: '/api/docs/:section/:path*/:filename.jpeg',
      },
      {
        source: '/:section/:path*/:filename.gif',
        destination: '/api/docs/:section/:path*/:filename.gif',
      },
      {
        source: '/:section/:path*/:filename.svg',
        destination: '/api/docs/:section/:path*/:filename.svg',
      },
      {
        source: '/:section.md',
        destination: '/:section',
      },
      {
        source: '/_pages/:path*',
        destination: '/docs/_pages/:path*'
      }
    ];
  },
  // Disable TypeScript checking during build
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    ignoreBuildErrors: true,
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  experimental: {
    // Disable automatic scroll restoration to prevent excessive history calls
    scrollRestoration: false,
  },
};

module.exports = nextConfig; 
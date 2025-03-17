/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
  // Enable image optimization for all domains
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/**',
      },
    ],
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
    ];
  },
};

module.exports = nextConfig; 
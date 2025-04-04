const withMDX = require('@next/mdx')();
const mdxOptions = require('./mdx.config.js');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
  
  // Enable image optimization for all domains
  images: {
    unoptimized: true, // Don't optimize images since we're serving from docs directory
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.ian.ceo',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ian.ceo',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.vercel.app',
        pathname: '/**',
      },
    ],
    domains: ['localhost', 'ian.ceo', 'www.ian.ceo', 'vercel.app'],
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
    ignoreBuildErrors: true,
  },
  
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  experimental: {
    scrollRestoration: false,
    mdxRs: true,
    optimizePackageImports: ['react-icons'],
  },
  
  webpack: (config, { isServer }) => {
    // Optimize vendor chunks
    config.optimization = {
      ...config.optimization,
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            name: 'vendor',
            test: /[\\/]node_modules[\\/]/,
            chunks: 'all',
            priority: 10
          }
        }
      }
    };
    
    return config;
  },
};

// Export the final configuration with MDX support
module.exports = withMDX({
  ...nextConfig,
  experimental: {
    ...nextConfig.experimental,
    mdxRs: {
      ...mdxOptions
    }
  }
}); 
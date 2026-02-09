const withMDX = require('@next/mdx')();
const mdxOptions = require('./mdx.config.js');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],

  // Externalize packages that should not be bundled in serverless functions
  serverExternalPackages: [
    '@anthropic-ai/sdk',
    '@google/genai',
    'lighthouse',
    'chrome-launcher',
    '@mermaid-js/mermaid-cli',
    'puppeteer',
    'sharp',
  ],

  // Include docs directory for filesystem-based static generation
  // We removed the pre-processed JSON approach as it was failing
  outputFileTracingExcludes: {
    '*': [
      // 'docs/**/*',  // REMOVED - need docs/ for filesystem loading
      'node_modules/@swc/core-linux-x64-gnu',
      'node_modules/@swc/core-linux-x64-musl',
      'node_modules/esbuild/linux',
      'node_modules/webpack/lib',
      '.git/**/*',
    ],
  },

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
    mdxRs: false, // Set to false since we're using custom MDX options
    optimizePackageImports: ['react-icons', 'lucide-react', '@heroicons/react'],
  },

  webpack: (config, { isServer }) => {
    // Mark heavy packages as external for server-side bundles
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push({
        '@anthropic-ai/sdk': 'commonjs @anthropic-ai/sdk',
        '@google/genai': 'commonjs @google/genai',
        'lighthouse': 'commonjs lighthouse',
        'chrome-launcher': 'commonjs chrome-launcher',
        '@mermaid-js/mermaid-cli': 'commonjs @mermaid-js/mermaid-cli',
        'puppeteer': 'commonjs puppeteer',
      });
    }

    // Optimize vendor chunks for client-side
    if (!isServer) {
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
    }

    return config;
  },
};

// Export the final configuration with MDX support
module.exports = withMDX({
  ...nextConfig,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx']
}); 
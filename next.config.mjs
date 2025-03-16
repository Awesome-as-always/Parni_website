/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "github.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.githubusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pbs.twimg.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.youtube.com",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      }
    ];
  },
  async rewrites() {
    return [
      // Handle hyphens in URLs for blog posts
      {
        source: '/blog/fiction/super-control',
        destination: '/blog/fiction/super_control',
      },
      // Generic rule for handling hyphens in URLs
      {
        source: '/blog/:path*',
        has: [
          {
            type: 'query',
            key: '_rsc',
            value: '(?<rsc>.*)',
          },
        ],
        destination: '/blog/:path*?_rsc=:rsc',
      },
    ];
  },
  poweredByHeader: false,
  // Configure webpack for better development experience
  webpack: (config, { dev, isServer }) => {
    // Keep proper error logging during development
    if (dev) {
      config.infrastructureLogging = {
        level: 'warn',
      };
    }
    
    // Fix for mermaid module
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
      };
    }
    
    return config;
  },
  // Ensure Fast Refresh is enabled
  reactStrictMode: true,
  // Increase the timeout for static generation
  staticPageGenerationTimeout: 120,
};

export default nextConfig;

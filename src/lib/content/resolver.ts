import { cache } from 'react';
import yaml from 'js-yaml';

// Define proper types for the site configuration
interface SiteConfig {
  site: {
    title: string;
    description: string;
    url: string;
    images: {
      og: string;
      twitter: string;
      favicon: string;
    };
    social: {
      twitter: {
        card: 'summary' | 'summary_large_image' | 'app' | 'player';
        handle: string;
      };
      openGraph: {
        type: 'website' | 'article' | 'profile';
        locale: string;
      };
    };
  };
  layout: {
    fonts: Array<{
      family: string;
      subsets: string[];
      variable?: string;
    }>;
    header: {
      navigation: {
        default_order: string[];
      };
    };
    footer: {
      copyright: string;
    };
  };
}

// Default site configuration with only structural defaults
const DEFAULT_SITE_CONFIG: SiteConfig = {
  site: {
    title: 'Site Title',
    description: 'Site Description',
    url: 'http://localhost:3000',
    images: {
      og: '/images/og-image.jpg',
      twitter: '/images/twitter-image.jpg',
      favicon: '/favicon.ico'
    },
    social: {
      twitter: {
        card: 'summary_large_image',
        handle: ''
      },
      openGraph: {
        type: 'website',
        locale: 'en_US'
      }
    }
  },
  layout: {
    fonts: [
      {
        family: 'Inter',
        subsets: ['latin']
      },
      {
        family: 'Space_Grotesk',
        subsets: ['latin'],
        variable: '--font-space-grotesk'
      }
    ],
    header: {
      navigation: {
        default_order: ['about', 'blog', 'projects', 'contact']
      }
    },
    footer: {
      copyright: '© {year} All rights reserved.'
    }
  }
};

interface ContentConfig {
  contentDir?: string;  // Default: 'docs'
  pagesDir?: string;    // Default: '_pages'
  defaultLayoutDir?: string; // Default: 'src/layouts/default'
}

const DEFAULT_CONFIG: ContentConfig = {
  contentDir: 'docs',
  pagesDir: '_pages',
  defaultLayoutDir: 'src/layouts/default'
};

// Runtime config loaded during build
let runtimeConfig: SiteConfig | null = null;

// Load and parse YAML configuration
export const loadConfig = cache(() => {
  if (runtimeConfig) {
    return runtimeConfig;
  }

  try {
    // During build time, use the default config
    if (typeof window === 'undefined' && process.env.NEXT_PHASE === 'phase-production-build') {
      return DEFAULT_SITE_CONFIG;
    }

    // Try to load from environment variable
    const configJson = process.env.NEXT_PUBLIC_SITE_CONFIG;
    if (configJson) {
      const loadedConfig = JSON.parse(configJson) as Partial<SiteConfig>;
      runtimeConfig = {
        site: {
          ...DEFAULT_SITE_CONFIG.site,
          ...(loadedConfig?.site || {}),
          social: {
            ...DEFAULT_SITE_CONFIG.site.social,
            ...(loadedConfig?.site?.social || {}),
            twitter: {
              ...DEFAULT_SITE_CONFIG.site.social.twitter,
              ...(loadedConfig?.site?.social?.twitter || {}),
            },
            openGraph: {
              ...DEFAULT_SITE_CONFIG.site.social.openGraph,
              ...(loadedConfig?.site?.social?.openGraph || {}),
            }
          }
        },
        layout: {
          ...DEFAULT_SITE_CONFIG.layout,
          ...(loadedConfig?.layout || {})
        }
      };
      return runtimeConfig;
    }
  } catch (e) {
    console.warn('Could not parse runtime config, using defaults');
  }

  return DEFAULT_SITE_CONFIG;
});

// Load page content from YAML - this will be handled differently
export const loadPageContent = cache((pageName: string) => {
  try {
    // During build time, return null
    if (typeof window === 'undefined' && process.env.NEXT_PHASE === 'phase-production-build') {
      return null;
    }

    // Try to load from environment variable
    const contentJson = process.env[`NEXT_PUBLIC_PAGE_${pageName.toUpperCase()}`];
    if (contentJson) {
      return JSON.parse(contentJson);
    }
    return null;
  } catch (e) {
    console.warn(`Could not load content for ${pageName}`);
    return null;
  }
});

// Map of page names to their layout components
const PAGE_LAYOUTS = {
  home: () => import('../../layouts/pages/home')
} as const;

type PageName = keyof typeof PAGE_LAYOUTS;

// Resolve page component and its content
export const resolvePage = cache(async (pageName: PageName, config: ContentConfig = DEFAULT_CONFIG) => {
  try {
    // Load the page content first
    const content = await loadPageContent(pageName);
    
    // Load the layout component
    const layoutLoader = PAGE_LAYOUTS[pageName];
    if (!layoutLoader) {
      throw new Error(`No layout found for ${pageName}`);
    }

    const layout = await layoutLoader();
    
    return {
      component: layout.default,
      content
    };
  } catch (error) {
    console.error('Error loading page:', error);
    throw error;
  }
});

// Helper to check if a page exists
export const hasPage = (pageName: string): pageName is PageName => {
  return pageName in PAGE_LAYOUTS;
};

// Helper to get content directory configuration
export const getContentConfig = (): ContentConfig => {
  return DEFAULT_CONFIG;
}; 
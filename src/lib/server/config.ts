import { readFileSync } from 'fs';
import { join } from 'path';
import { existsSync } from 'fs';
import yaml from 'js-yaml';
import { cache } from 'react';

// Define the config types
export interface SiteConfig {
  site: {
    title: string;
    description: string;
    url: string;
    language: string;
    favicon: string;
    copyright: string;
  };
  author: {
    name: string;
    email: string;
    link: string;
    social: {
      twitter: string;
      github: string;
      bluesky: string;
      threads: string;
    };
  };
  rss: {
    title: string;
    description: string;
    categories: string[];
    ttl: number;
  };
}

// Default config
const defaultConfig: SiteConfig = {
  site: {
    title: "Ian Derrington",
    description: "Personal blog and research insights",
    url: "https://ian.ceo",
    language: "en",
    favicon: "/favicon.ico",
    copyright: "All rights reserved"
  },
  author: {
    name: "Ian Derrington",
    email: "ianderrington@gmail.com",
    link: "/about",
    social: {
      twitter: "https://twitter.com/ianderrington",
      github: "https://github.com/ianderrington",
      bluesky: "https://bsky.app/profile/sentienti.bsky.social",
      threads: "https://www.threads.net/@supernalai"
    }
  },
  rss: {
    title: "Ian Derrington's Blog",
    description: "Latest posts from Ian Derrington on research, technology, and insights",
    categories: ["Technology", "Research", "Science"],
    ttl: 60
  }
};

// Cached config loader - ensures it only loads once
export const loadSiteConfig = cache((): SiteConfig => {
  try {
    const configPath = join(process.cwd(), 'docs', 'site.config.yaml');
    
    if (!existsSync(configPath)) {
      console.warn('Site config file not found, using defaults');
      return defaultConfig;
    }
    
    const configContent = readFileSync(configPath, 'utf8');
    const yamlConfig = yaml.load(configContent) as Partial<SiteConfig>;
    
    // Deep merge the loaded config with defaults
    return {
      site: {
        ...defaultConfig.site,
        ...yamlConfig.site,
      },
      author: {
        ...defaultConfig.author,
        ...yamlConfig.author,
        social: {
          ...defaultConfig.author.social,
          ...yamlConfig.author?.social,
        }
      },
      rss: {
        ...defaultConfig.rss,
        ...yamlConfig.rss,
        categories: yamlConfig.rss?.categories || defaultConfig.rss.categories,
      }
    };
  } catch (e) {
    console.error('Error loading site config:', e);
    return defaultConfig;
  }
}); 
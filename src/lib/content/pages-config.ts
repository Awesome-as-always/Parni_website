import fs from 'fs/promises';
import path from 'path';
import yaml from 'js-yaml';
import { logger } from '../logger';

/**
 * Interface for the .pages configuration file
 */
export interface PagesConfig {
  nav?: string[];
  title?: string;
  order?: number;
  hide?: string[];
}

/**
 * Read and parse a .pages configuration file
 * @param dirPath The directory path containing the .pages file
 * @returns The parsed configuration or null if no file exists
 */
export async function readPagesConfig(dirPath: string): Promise<PagesConfig | null> {
  try {
    const pagesPath = path.join(dirPath, '.pages');
    
    // Check if the file exists
    try {
      await fs.access(pagesPath);
    } catch (error) {
      // File doesn't exist, return null
      return null;
    }
    
    // Read the file
    const content = await fs.readFile(pagesPath, 'utf-8');
    
    // Parse YAML
    const config = yaml.load(content) as PagesConfig;
    
    return config || {};
  } catch (error) {
    logger.error(`Error reading .pages config from ${dirPath}: ${error}`);
    return null;
  }
}

/**
 * Sort items based on a .pages configuration
 * @param items Array of items with slugs
 * @param config The .pages configuration
 * @returns Sorted array of items
 */
export function sortByPagesConfig<T extends { slug: string }>(
  items: T[],
  config: PagesConfig | null
): T[] {
  if (!config || !config.nav || config.nav.length === 0) {
    return items;
  }
  
  const result: T[] = [];
  const itemMap = new Map<string, T>();
  const remainingItems: T[] = [];
  
  // Create a map of items by their slug for easy lookup
  items.forEach(item => {
    // Get the last part of the slug (filename or directory name)
    const parts = item.slug.split('/');
    const lastPart = parts[parts.length - 1];
    
    // Store in map with both versions (with and without .md)
    itemMap.set(lastPart, item);
    itemMap.set(`${lastPart}.md`, item);
    
    // Also add to remaining items
    remainingItems.push(item);
  });
  
  // Process items in the order specified by the nav array
  config.nav.forEach(navItem => {
    if (navItem === '...') {
      // Add all remaining items that haven't been explicitly ordered
      const processedSlugs = new Set(result.map(item => item.slug));
      remainingItems
        .filter(item => !processedSlugs.has(item.slug))
        .forEach(item => result.push(item));
    } else {
      // Strip .md extension if present for matching
      const cleanNavItem = navItem.endsWith('.md') 
        ? navItem.substring(0, navItem.length - 3) 
        : navItem;
      
      // Try to find the item
      const item = itemMap.get(navItem) || itemMap.get(cleanNavItem);
      
      if (item) {
        // Add to result and remove from remaining items
        result.push(item);
        const index = remainingItems.findIndex(i => i.slug === item.slug);
        if (index !== -1) {
          remainingItems.splice(index, 1);
        }
      }
    }
  });
  
  // Add any remaining items that weren't in the nav array
  if (!config.nav.includes('...')) {
    remainingItems.forEach(item => {
      if (!result.includes(item)) {
        result.push(item);
      }
    });
  }
  
  return result;
}

/**
 * Get the root .pages configuration for the site
 * Used for ordering the main navigation
 */
export async function getRootPagesConfig(): Promise<PagesConfig | null> {
  try {
    const docsPath = path.join(process.cwd(), 'docs');
    return await readPagesConfig(docsPath);
  } catch (error) {
    logger.error(`Error reading root .pages config: ${error}`);
    return null;
  }
} 
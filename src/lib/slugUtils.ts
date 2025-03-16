/**
 * Utility functions for handling slugs and path normalization
 */

/**
 * Normalizes a slug by converting to lowercase, replacing spaces with hyphens,
 * removing special characters, and handling other edge cases
 * 
 * @param path The path or slug to normalize
 * @returns Normalized slug
 */
export function normalizeSlug(path: string): string {
  // Split the path by slashes and normalize each segment
  return path
    .split('/')
    .map(segment => 
      segment
        .toLowerCase()
        .replace(/\s+/g, '-')     // Replace spaces with hyphens
        .replace(/%20/g, '-')     // Replace %20 with hyphens
        .replace(/[^a-z0-9-_]/g, '-') // Replace non-alphanumeric chars with hyphens (keep underscores)
        .replace(/-+/g, '-')      // Replace multiple hyphens with single hyphen
        .replace(/^-|-$/g, '')    // Remove leading/trailing hyphens
    )
    .join('/');
}

/**
 * Normalizes a slug for URL comparison by converting underscores to hyphens
 * 
 * @param slug The slug to normalize for URL comparison
 * @returns URL-friendly normalized slug
 */
export function normalizeForUrlComparison(slug: string): string {
  return slug.toLowerCase().replace(/_/g, '-').replace(/\s+/g, '-');
}

/**
 * Finds the best partial match for a path in a path map
 * 
 * @param normalizedPath The normalized path to find a match for
 * @param pathMap The map of normalized paths to actual paths
 * @returns The best matching path or null if no match found
 */
export function findBestPartialMatch(normalizedPath: string, pathMap: Map<string, string>): string | null {
  // Try to find a partial match by removing segments from the end
  const parts = normalizedPath.split('/');
  
  for (let i = parts.length - 1; i > 0; i--) {
    const partialPath = parts.slice(0, i).join('/');
    if (pathMap.has(partialPath)) {
      return pathMap.get(partialPath) || null;
    }
  }
  
  return null;
} 
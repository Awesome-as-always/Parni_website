import path from 'path';
import { getContentDirectory } from './content/filesystem';
import { DEFAULT_IMAGES } from './constants';

/**
 * Represents the structure of a cover image object in metadata.
 */
export interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

/**
 * Resolves the final image path for use in components.
 * 
 * Handles:
 * - External URLs (http/https)
 * - Absolute paths starting with '/'
 * - Relative paths within the content directory
 * - Fallback images
 * - Section-specific default images
 * 
 * @param imageSource - The primary image source (string URL or CoverImage object).
 * @param fallbackImage - A secondary image source (string URL) if the primary is not found.
 * @param section - The current content section (e.g., 'blog', 'projects').
 * @param fullSlug - The full slug of the content item (e.g., 'blog/my-post' or 'projects/my-project/sub-folder').
 * @returns The resolved image path (string).
 */
export function resolveImagePath(
  imageSource: CoverImage | string | null | undefined,
  fallbackImage: string | null | undefined,
  section: string,
  fullSlug: string
): string {
  let imagePath: string | undefined | null = null;

  // 1. Check if imageSource is a CoverImage object
  if (typeof imageSource === 'object' && imageSource?.url) {
    imagePath = imageSource.url;
  } 
  // 2. Check if imageSource is a non-empty string
  else if (typeof imageSource === 'string' && imageSource.trim() !== '') {
    imagePath = imageSource;
  } 
  // 3. Check if fallbackImage is a non-empty string
  else if (typeof fallbackImage === 'string' && fallbackImage.trim() !== '') {
    imagePath = fallbackImage;
  }

  // 4. If we have a potential path, resolve it
  if (imagePath) {
    // a. If it's an external URL, return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }

    // b. If it's an absolute path (starts with '/'), assume it's relative to the public dir
    if (imagePath.startsWith('/')) {
      // Ensure no double slashes
      return path.join('/', imagePath).replace(/\\/g, '/'); 
    }

    // c. If it's relative, assume it's relative to the content item's directory
    const contentDir = getContentDirectory().split('/').pop() || 'docs';
    // Determine the base directory for the content item
    const itemDir = path.dirname(fullSlug); 
    // Construct the path relative to the '/docs' route prefix
    const relativePath = path.join('/', contentDir, itemDir, imagePath);
    // Normalize path separators for URL
    return relativePath.replace(/\\/g, '/'); 
  }

  // 5. If no specific image path found, use default images
  const sectionDefault = DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
  const postDefault = DEFAULT_IMAGES.post;
  const collectionDefault = DEFAULT_IMAGES.collection; // Assuming a default collection image exists

  // Prefer section default, then post, then collection, then a final fallback
  return sectionDefault || postDefault || collectionDefault || '/default-image.png'; // Add a final fallback if needed
} 
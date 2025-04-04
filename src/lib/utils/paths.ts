import { Post } from '@/lib/content';
import { DEFAULT_IMAGES } from '@/lib/constants';

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

/**
 * Resolves an image path based on the post's location and image path type
 */
export function resolveImagePath(
  imagePath: string | CoverImage | undefined,
  post: Post,
  section: string,
  fallback: string = DEFAULT_IMAGES.post
): string {
  // Handle undefined case
  if (!imagePath) {
    return fallback;
  }

  // Handle CoverImage object
  const imageUrl = typeof imagePath === 'object' ? imagePath.url : imagePath;

  // Handle empty string
  if (!imageUrl) {
    return fallback;
  }

  // If the image path is already absolute or a URL, return it as is
  if (imageUrl.startsWith('/') || imageUrl.startsWith('http')) {
    return imageUrl;
  }

  // Remove any './' prefix from the image path
  const cleanImagePath = imageUrl.replace(/^\.\//, '');

  // Get the directory path from the post's slug
  const slugParts = post.slug.split('/');
  const lastPart = slugParts[slugParts.length - 1];

  // Get the parent directory path
  const parentDir = slugParts.slice(0, -1).join('/');

  // If the image path starts with 'images/', it's relative to the post's directory
  if (cleanImagePath.startsWith('images/')) {
    return `/${parentDir}/${cleanImagePath}`;
  }

  // Otherwise, treat it as relative to the section root
  return `/${section}/${cleanImagePath}`;
} 
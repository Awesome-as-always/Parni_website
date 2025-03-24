// Default image paths
const DEFAULT_POST_IMAGE = '/images/default-post.jpg';
const DEFAULT_COLLECTION_IMAGE = '/images/default-collection.jpg';
const DEFAULT_MUSINGS_IMAGE = '/images/default-musings.jpg';

// All sections with their default images
export const SECTION_IMAGES = {
  blog: DEFAULT_POST_IMAGE,
  fiction: DEFAULT_POST_IMAGE,
  musings: DEFAULT_MUSINGS_IMAGE,
  projects: DEFAULT_POST_IMAGE,
  about: DEFAULT_POST_IMAGE,
} as const;

export const DEFAULT_IMAGES = {
  post: DEFAULT_POST_IMAGE,
  collection: DEFAULT_COLLECTION_IMAGE,
  section: SECTION_IMAGES
} as const;

// Type for sections to ensure type safety
export type ContentSection = keyof typeof SECTION_IMAGES; 
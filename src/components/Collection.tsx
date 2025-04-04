import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SafeHTML from '@/components/SafeHTML';
import PostCard from './PostCard';
import SocialShare from './SocialShare';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';
import CardGrid from '@/components/CardGrid';
import { getContentDirectory } from '@/lib/content/filesystem';
import { DEFAULT_IMAGES } from '@/lib/constants';
import { filterDrafts } from '@/lib/content/filters';
import { formatDate } from '@/lib/utils/dates';
import { Post } from '@/lib/content';
import { resolveImagePath } from '@/lib/utils/paths';

interface CollectionProps {
  post?: Post;
  items?: Post[];
  section?: string;
  defaultImage?: string;
}

interface FolderItem {
  type: 'folder';
  slug: string;
  fullSlug: string;
  posts: Post[];
  indexPost?: Post;
  path: string;
  title: string;
  name: string;
}

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

// Move getImagePath outside the component and make it handle relative paths
function getImagePath(coverImage: CoverImage | string | null | undefined, fallbackImage: string | undefined, section: string, fullSlug: string): string {
  // Handle coverImage object or string, ensuring null becomes undefined
  const imageUrl = coverImage 
    ? (typeof coverImage === 'string' ? coverImage : coverImage.url) 
    : undefined;
  
  if (!imageUrl && !fallbackImage) {
    if (section && DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]) {
      return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
    }
    return DEFAULT_IMAGES.collection;
  }

  const imagePath = imageUrl || fallbackImage;
  
  if (!imagePath) {
    return DEFAULT_IMAGES.collection;
  }

  // If the image path is already absolute or a URL, return it as is
  if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
    return imagePath;
  }

  // Handle relative paths
  // Remove any './' prefix from the image path
  const cleanImagePath = imagePath.replace(/^\.\//, '');

  // For relative paths in a post's directory, use the full slug
  // This ensures we look in the correct directory for the image
  return `/${fullSlug}/${cleanImagePath}`;
}

export default async function Collection({ post, items: propItems, section: propSection, defaultImage }: CollectionProps) {
  // If post is provided, use its child posts and section
  const items = post ? (post.childPosts || []) : (propItems || []);
  const section = post ? (post.sectionId || '') : (propSection || '');
  
  if (!items.length) {
    return null;
  }
  
  // Filter out drafts and duplicates
  const visiblePosts = filterDrafts(items).filter(childPost => {
    // Don't show exact duplicates (same slug)
    if (!childPost || !childPost.metadata) return false;
    if (items.findIndex(p => p?.slug === childPost.slug) !== items.indexOf(childPost)) return false;
    return true;
  });
  
  // Group posts by their parent folder
  const postsByFolder: Record<string, Post[]> = {};
  const directChildPosts: Post[] = [];
  
  if (post) {
    visiblePosts.forEach(childPost => {
      // Get paths without /index suffix
      const currentPath = post.path.join('/').replace(/\/index$/, '');
      const childPath = childPost.path.join('/').replace(/\/index$/, '');
      const childDir = childPost.path.slice(0, -1).join('/');
      
      // A post is a direct child if its directory matches the current path
      // or if it's an index file whose parent matches the current path
      if (childDir === currentPath || (childPost.isIndex && childPath === currentPath)) {
        directChildPosts.push(childPost);
        return;
      }
      
      // Handle nested directories
      if (childPath.startsWith(currentPath + '/')) {
        // Get the next directory level while maintaining full path
        const remainingPath = childPath.substring(currentPath.length + 1);
        const nextDir = remainingPath.split('/')[0];
        
        // Create the folder slug maintaining the full path
        const folderPath = `${currentPath}/${nextDir}`;
        const folderSlug = folderPath.replace(/^docs\//, '');
        
        if (!postsByFolder[folderSlug]) {
          postsByFolder[folderSlug] = [];
        }
        
        // Add to folder if not already present
        if (!postsByFolder[folderSlug].some(p => p.slug === childPost.slug)) {
          postsByFolder[folderSlug].push(childPost);
        }
      }
    });
  } else {
    // If no post is provided, treat all items as direct child posts
    directChildPosts.push(...visiblePosts);
  }
  
  // Sort content based on .pages config if we have a post
  let sortedDirectChildPosts = directChildPosts;
  let sortedFolderItems: FolderItem[] = [];
  
  if (post) {
    const collectionPath = post.path.join('/');
    const pagesConfig = await readPagesConfig(collectionPath);
    sortedDirectChildPosts = sortByPagesConfig(directChildPosts, pagesConfig);
    
    // Sort and prepare folder items
    const folderItems = Object.entries(postsByFolder).map(([slug, posts]) => {
      // Find the index post for this folder if it exists
      const indexPost = posts.find(p => p.isIndex);
      // Get all non-index posts
      const regularPosts = posts.filter(p => !p.isIndex);
      
      // Get the title from either the index post or the folder name
      const title = indexPost?.metadata.title || slug.split('/').pop()?.replace(/-/g, ' ');
      
      return {
        type: 'folder' as const,
        slug: slug.split('/').pop() || '',
        fullSlug: slug,
        posts: regularPosts,
        indexPost,
        path: slug,
        title,
        name: title
      } as FolderItem;
    });
    
    sortedFolderItems = sortByPagesConfig(folderItems, pagesConfig);
  }
  
  // Combine all items
  const allItems = [...sortedFolderItems, ...sortedDirectChildPosts];
  
  return (
    <div className="page-transition-container w-full">
      {/* Index content styled like a post */}
      {post?.html && (
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl mb-8">
          <article className="bg-white dark:bg-gray-900 rounded-lg overflow-hidden lg:shadow-lg lg:border lg:border-gray-100 dark:lg:border-gray-800">
            <div className="p-4 sm:p-8">
              <header className="mb-8 text-center">
                <h1 className="text-4xl sm:text-5xl font-bold mb-4 text-gray-900 dark:text-gray-50">
                  {post.metadata.title}
                </h1>
                
                {post.metadata.date && (
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(post.metadata.date)}
                  </div>
                )}
              </header>

              <div className="prose prose-lg max-w-none dark:prose-invert text-gray-600 dark:text-gray-300">
                <SafeHTML html={post.html} />
              </div>
            </div>
          </article>
        </div>
      )}
      
      {/* Card Grid */}
      <div className="container mx-auto px-4 sm:px-6 py-4">
        <CardGrid 
          items={allItems}
          section={section}
          defaultImage={defaultImage || DEFAULT_IMAGES.collection}
        />
      </div>
    </div>
  );
} 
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
import { getImagePath } from '@/lib/utils/image-paths';

interface CollectionProps {
  post: Post;
}

interface FolderItem {
  slug: string;
  fullSlug: string;
  posts: Post[];
  indexPost?: Post;
  path: string;
}

export { getImagePath };  // Re-export for backward compatibility

export default async function Collection({ post }: CollectionProps) {
  const { childPosts } = post;
  
  if (!childPosts) {
    return null;
  }

  // Don't show draft collections
  if (post.metadata.draft) {
    return null;
  }
  
  // Get the section from the post slug
  const section = post.slug.split('/')[0];
  
  // Filter out drafts and duplicates
  const visiblePosts = filterDrafts(childPosts).filter(childPost => {
    // Don't show the current post
    if (childPost.slug === post.slug) return false;
    // Don't show exact duplicates (same slug)
    if (childPosts.findIndex(p => p.slug === childPost.slug) !== childPosts.indexOf(childPost)) return false;
    // Don't show draft posts
    if (childPost.metadata.draft) return false;
    return true;
  });
  
  // Group posts by their parent folder
  const postsByFolder: Record<string, Post[]> = {};
  const directChildPosts: Post[] = [];
  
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
  
  // Sort content based on .pages config
  const collectionPath = post.path.join('/');
  const pagesConfig = await readPagesConfig(collectionPath);
  const sortedDirectChildPosts = sortByPagesConfig(directChildPosts, pagesConfig);
  
  // Sort and prepare folder items
  const folderItems = Object.entries(postsByFolder).map(([slug, posts]) => {
    // Find the index post for this folder if it exists
    const indexPost = posts.find(p => p.isIndex);
    // Get all non-index posts
    const regularPosts = posts.filter(p => !p.isIndex);
    
    // Get just the folder name from the full path
    const folderName = slug.split('/').pop() || '';
    
    return {
      slug: folderName,
      fullSlug: slug,  // Use the full path without duplicating the folder name
      posts: regularPosts,
      indexPost,
      path: slug
    } as FolderItem;
  });
  
  const sortedFolderItems = sortByPagesConfig(folderItems, pagesConfig);
  
  // Combine all items, filtering out folders that only contain drafts
  const allItems = [...sortedFolderItems, ...sortedDirectChildPosts].filter(item => {
    if ('posts' in item) {
      // For folders, check if they have any non-draft posts
      return item.posts.some(post => !post.metadata.draft);
    }
    return true;
  });

  // Don't render anything if there's no content to show
  if (!post.html && allItems.length === 0) {
    return null;
  }

  return (
    <div className="page-transition-container w-full">
      {/* Index content styled like a post */}
      {post.html && (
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
      {allItems.length > 0 && (
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <CardGrid 
            items={allItems}
            section={post.sectionId || ''}
            getImagePath={getImagePath}
            defaultImage={DEFAULT_IMAGES.collection}
          />
        </div>
      )}
    </div>
  );
} 
import React from 'react';
import { Post } from '@/lib/content';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SafeHTML from './SafeHTML';
import PostCard from './PostCard';
import SocialShare from './SocialShare';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';
import CardGrid from './CardGrid';
import { getContentDirectory } from '@/lib/content/filesystem';

// Default images for different content types
const DEFAULT_IMAGES = {
  post: '/images/default-post.jpg',
  collection: '/images/default-collection.jpg',
  section: {
    blog: '/images/default-post.jpg',
    fiction: '/images/default-post.jpg',
    musings: '/images/default-musings.jpg',
    projects: '/images/default-post.jpg',
    about: '/images/default-post.jpg',
  }
};

interface CollectionProps {
  post: Post;
}

function getImagePath(imagePath: string | undefined, section: string, fullSlug: string): string {
  if (!imagePath) {
    if (section && DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]) {
      return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
    }
    return DEFAULT_IMAGES.collection;
  }

  // If the image path is already absolute or a URL, return it as is
  if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
    return imagePath;
  }

  // Remove any './' prefix from the image path
  const cleanImagePath = imagePath.replace(/^\.\//, '');

  // Debug log
  console.log('Image path debug:', {
    original: imagePath,
    clean: cleanImagePath,
    section,
    fullSlug
  });

  // If the path starts with 'images/', it's relative to the current folder
  if (cleanImagePath.startsWith('images/')) {
    // For index posts, use the parent directory path
    const parentPath = fullSlug.replace(/\/index$/, '');
    const result = `/${parentPath}/${cleanImagePath}`;
    console.log('Constructed image path:', result);
    return result;
  }

  // Otherwise, assume it's relative to the section root
  return `/${section}/${cleanImagePath}`;
}

export default async function Collection({ post }: CollectionProps) {
  const { childPosts } = post;
  
  if (!childPosts) {
    return null;
  }
  
  // Get the section from the post slug
  const section = post.slug.split('/')[0];
  
  // Filter out index posts and duplicates
  const nonIndexChildPosts = childPosts.filter(childPost => {
    if (childPost.isIndex) return false;
    if (childPost.metadata.title === post.metadata.title) return false;
    if (childPost.slug === post.slug) return false;
    return true;
  });
  
  // Group posts by their parent folder
  const postsByFolder: Record<string, Post[]> = {};
  const directChildPosts: Post[] = [];
  
  nonIndexChildPosts.forEach(childPost => {
    const currentPostPathStr = post.path.join('/');
    const childPostPathStr = childPost.path.join('/');
    
    const currentPostDir = currentPostPathStr.endsWith('/index') 
      ? currentPostPathStr.substring(0, currentPostPathStr.length - 6)
      : currentPostPathStr;
    
    const childPostDir = childPostPathStr.substring(0, childPostPathStr.lastIndexOf('/'));
    
    if (childPostDir === currentPostDir) {
      directChildPosts.push(childPost);
      return;
    }
    
    if (childPostDir.startsWith(currentPostDir + '/')) {
      const remainingPath = childPostDir.substring(currentPostDir.length + 1);
      
      if (!remainingPath.includes('/')) {
        // Use the full path from the post's location
        const folderSlug = childPostDir.split('/').slice(1).join('/');  // Remove 'docs' prefix
        if (!postsByFolder[folderSlug]) {
          postsByFolder[folderSlug] = [];
        }
        postsByFolder[folderSlug].push(childPost);
      }
    }
  });
  
  // Find index posts for each folder
  const folderIndexPosts: Record<string, Post> = {};
  childPosts.filter(childPost => childPost.isIndex && childPost.slug !== post.slug).forEach(indexPost => {
    const parentFolder = indexPost.slug.replace('/index', '');
    if (postsByFolder[parentFolder]) {
      folderIndexPosts[parentFolder] = indexPost;
    }
  });
  
  // Sort content based on .pages config
  const collectionPath = post.path.join('/');
  const pagesConfig = await readPagesConfig(collectionPath);
  const sortedDirectChildPosts = sortByPagesConfig(directChildPosts, pagesConfig);
  
  // Sort and prepare folder items
  const folderItems = Object.keys(postsByFolder).map(slug => {
    const indexPost = folderIndexPosts[slug];
    const folderPath = postsByFolder[slug][0]?.path;
    console.log('Creating folder item:', {
      slug,
      indexPostSlug: indexPost?.slug,
      indexPostPath: indexPost?.path,
      folderPath,
      fullSlug: slug  // Use the folder slug for image paths
    });
    return {
      slug: slug.split('/').pop() || '',
      fullSlug: slug,  // Always use the folder slug for image paths
      posts: postsByFolder[slug],
      indexPost: indexPost
    };
  });
  
  const sortedFolderItems = sortByPagesConfig(folderItems, pagesConfig);
  
  // Combine all items into one array for unified display
  const allItems = [
    ...sortedFolderItems,
    ...sortedDirectChildPosts
  ];
  
  return (
    <div className="page-transition-container w-full">
      {/* Enhanced header section with title and index content */}
      <div className="bg-white dark:bg-gray-800 py-8 mb-6 shadow-sm border-b border-gray-100 dark:border-gray-700">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">{post.metadata.title}</h1>
            
            {/* Only render the index content if it exists */}
            {post.html && (
              <div className="prose max-w-none dark:prose-invert text-gray-600 dark:text-gray-300">
                <SafeHTML html={post.html} />
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 py-4 pb-8">
        <CardGrid 
          items={allItems}
          section={section}
          getImagePath={getImagePath}
          defaultImage={DEFAULT_IMAGES.collection}
        />
      </div>
    </div>
  );
} 
import React from 'react';
import { Post } from '@/lib/content';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SafeHTML from './SafeHTML';
import PostCard from './PostCard';
import SocialShare from './SocialShare';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';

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

function getImagePath(imagePath: string | undefined, section: string, slug: string): string {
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

  // Get the directory path from the slug
  const slugSegments = slug.split('/');
  const dirPath = slugSegments.slice(0, -1).join('/');

  // If we have a directory path, join it with the image path
  if (dirPath) {
    return `/${dirPath}/${cleanImagePath}`;
  }
  
  // If no directory path, the image is at the section root
  return `/${section}/${cleanImagePath}`;
}

export default async function Collection({ post }: CollectionProps) {
  const { childPosts } = post;
  
  if (!childPosts) {
    return null;
  }
  
  // Get the section from the post slug
  const section = post.slug.split('/')[0];
  const slugSegments = post.slug.split('/').slice(1);
  
  // Get the image path for the collection
  const collectionImagePath = post.metadata.image 
    ? getImagePath(post.metadata.image, section, post.slug)
    : DEFAULT_IMAGES.collection;
  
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
        const folderSlug = childPostDir;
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
  const folderItems = Object.keys(postsByFolder).map(slug => ({
    slug: slug.split('/').pop() || '',
    fullSlug: slug,
    posts: postsByFolder[slug],
    indexPost: folderIndexPosts[slug]
  }));
  
  const sortedFolderItems = sortByPagesConfig(folderItems, pagesConfig);
  
  // Combine all items into one array for unified display
  const allItems = [
    ...sortedFolderItems.map(item => ({
      type: 'folder' as const,
      ...item
    })),
    ...sortedDirectChildPosts.map(post => ({
      type: 'post' as const,
      post
    }))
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
        {/* Combined grid for both collections and posts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 justify-items-center">
          {allItems.map((item) => {
            if (item.type === 'folder') {
              const folderTitle = item.indexPost?.metadata.title || 
                item.slug.charAt(0).toUpperCase() + item.slug.slice(1).replace(/-/g, ' ');
              
              const folderExcerpt = item.indexPost?.excerpt?.replace(/<[^>]*>/g, '') || 
                item.indexPost?.metadata.description ||
                `${item.posts.length} ${item.posts.length === 1 ? 'post' : 'posts'}`;
              
              const imagePath = item.indexPost?.metadata.image 
                ? getImagePath(
                    item.indexPost.metadata.image, 
                    section, 
                    item.fullSlug
                  )
                : DEFAULT_IMAGES.collection;
              
              return (
                <div key={item.fullSlug} className="card-wrapper">
                  <div className="folder-card folder-card-stacked w-full relative group">
                    <Link href={`/${item.fullSlug}`}>
                      <div className="folder-card-image-container">
                        <div className="folder-card-stack-effect"></div>
                        <SafeImage 
                          src={imagePath}
                          alt={folderTitle || 'Collection image'}
                          width={300}
                          height={200}
                          className="folder-card-image"
                        />
                      </div>
                      <div className="folder-card-content">
                        <h3 className="folder-card-title">{folderTitle}</h3>
                        <p className="folder-card-description">{folderExcerpt}</p>
                        <div className="folder-card-action">
                          <span>Browse collection</span>
                          <span className="folder-card-arrow">→</span>
                        </div>
                      </div>
                    </Link>
                    <div className="card-share-button">
                      <SocialShare
                        title={folderTitle}
                        description={folderExcerpt}
                        tags={item.indexPost?.metadata.tags}
                        isCircular={true}
                        isCompact={true}
                      />
                    </div>
                  </div>
                </div>
              );
            } else {
              return (
                <div key={item.post.slug} className="card-wrapper">
                  <PostCard 
                    post={item.post} 
                    section={section}
                    showDate={false}
                  />
                </div>
              );
            }
          })}
        </div>
      </div>
    </div>
  );
} 
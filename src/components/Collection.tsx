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
  
  return (
    <>
      <div className="bg-white dark:bg-gray-800 py-8 mb-8 shadow-sm">
        <div className="container mx-auto px-4 max-w-4xl">
          <header className="mb-4">
            <h1 className="text-4xl font-bold mb-4 text-center">{post.metadata.title}</h1>
            {post.html && (
              <div className="prose max-w-none dark:prose-invert mx-auto text-left">
                <SafeHTML html={post.html} className="text-left" />
              </div>
            )}
          </header>
        </div>
      </div>
      
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Folder Collections */}
          {sortedFolderItems.map((item) => {
            const folderTitle = item.indexPost?.metadata.title || 
              item.slug.charAt(0).toUpperCase() + item.slug.slice(1).replace(/-/g, ' ');
            
            const folderExcerpt = item.indexPost?.excerpt?.replace(/<[^>]*>/g, '') || 
              `${item.posts.length} ${item.posts.length === 1 ? 'post' : 'posts'}`;
            
            const imagePath = item.indexPost?.metadata.image 
              ? getImagePath(
                  item.indexPost.metadata.image, 
                  section, 
                  item.fullSlug
                )
              : DEFAULT_IMAGES.collection;
            
            return (
              <div key={item.fullSlug} className="w-full">
                <div className="folder-card w-full h-full relative group">
                  <Link href={`/${item.fullSlug}`} className="block h-full">
                    <div className="folder-card-image-container w-full aspect-[3/2] relative overflow-hidden">
                      <SafeImage 
                        src={imagePath}
                        alt={folderTitle}
                        fill={true}
                        className="folder-card-image object-cover"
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
                      isCircular={true}
                      isCompact={true}
                    />
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Direct Posts */}
          {sortedDirectChildPosts.map((childPost) => (
            <div key={childPost.slug} className="w-full">
              <PostCard 
                post={childPost} 
                section={section}
                showDate={true}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
} 
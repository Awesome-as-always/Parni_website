import React from 'react';
import { Post } from '@/lib/content';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SafeHTML from './SafeHTML';
import PostCard from './PostCard';
import SocialShare from './SocialShare';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';

const DEFAULT_IMAGES = {
  post: '/images/default-post.jpg',
  collection: '/images/default-collection.jpg',
  section: {
    // Add any section-specific default images here
  },
};

interface SubCollectionPageProps {
  post: Post;
}

function getImagePath(imagePath: string | undefined, section: string, slugSegments: string[]): string {
  if (!imagePath) {
    // For default section images, check if they exist, otherwise fall back to default-post
    if (section && DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]) {
      const sectionImage = DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
      return sectionImage;
    }
    return DEFAULT_IMAGES.post;
  }

  // If the image path is already absolute or a URL, return it as is
  if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
    return imagePath;
  }

  // Remove any './' prefix from the image path
  const cleanImagePath = imagePath.replace(/^\.\//, '');

  // If the image path starts with 'images/', assume it's in the public directory
  if (cleanImagePath.startsWith('images/')) {
    return `/${cleanImagePath}`;
  }

  // For content images, construct the path relative to the content file
  const dirPath = slugSegments
    .slice(0, -1) // Remove the markdown file name
    .map(s => s.replace(/-/g, '_'));

  // Build the path relative to the markdown file's location
  return `/${[section, ...dirPath, cleanImagePath].join('/')}`;
}

export default async function SubCollectionPage({ post }: SubCollectionPageProps) {
  const { childPosts } = post;
  
  if (!childPosts) {
    return null;
  }
  
  // Get the section from the post slug
  const section = post.slug.split('/')[0];
  // Get the path segments after the section
  const slugSegments = post.slug.split('/').slice(1);
  
  // Get the image path for the collection
  const collectionImagePath = post.metadata.image 
    ? getImagePath(post.metadata.image, section, [...slugSegments, 'index.md'])
    : DEFAULT_IMAGES.collection;
  
  // Filter out ALL index posts from the list of posts
  // Also filter out posts that have the same title as the collection name (these are likely index files)
  const nonIndexChildPosts = childPosts.filter(childPost => {
    // Skip if this is an index file
    if (childPost.isIndex) {
      return false;
    }
    
    // Skip if this post has the same title as the collection name (likely an index file)
    if (childPost.metadata.title === post.metadata.title) {
      return false;
    }
    
    // Skip if this is the collection slug (another way to identify the index file)
    if (childPost.slug === post.slug) {
      return false;
    }
    
    return true;
  });
  
  // Group posts by their parent folder
  const postsByFolder: Record<string, Post[]> = {};
  const directChildPosts: Post[] = [];
  
  nonIndexChildPosts.forEach(childPost => {
    // Convert path arrays to strings for comparison
    const currentPostPathStr = post.path.join('/');
    const childPostPathStr = childPost.path.join('/');
    
    // Get the current post directory (remove index.md if present)
    const currentPostDir = currentPostPathStr.endsWith('/index') 
      ? currentPostPathStr.substring(0, currentPostPathStr.length - 6) // Remove /index
      : currentPostPathStr;
    
    // Get the child post directory
    const childPostDir = childPostPathStr.substring(0, childPostPathStr.lastIndexOf('/'));
    
    // If the child post is in the same directory as the current post
    if (childPostDir === currentPostDir) {
      directChildPosts.push(childPost);
      return;
    }
    
    // Check if it's a direct subfolder (one level down)
    // First, remove the common prefix (current post directory)
    if (childPostDir.startsWith(currentPostDir + '/')) {
      const remainingPath = childPostDir.substring(currentPostDir.length + 1);
      
      // If there are no more slashes, it's a direct subfolder
      if (!remainingPath.includes('/')) {
        // Create a folder slug from the content directory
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
  
  // Read .pages configuration for this collection
  const collectionPath = post.path.join('/');
  const pagesConfig = await readPagesConfig(collectionPath);
  
  // Sort direct child posts based on .pages configuration
  const sortedDirectChildPosts = sortByPagesConfig(directChildPosts, pagesConfig);
  
  // Sort folders based on .pages configuration
  const folderSlugs = Object.keys(postsByFolder);
  const folderItems = folderSlugs.map(slug => ({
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
        {/* Render folder collections FIRST */}
        {sortedFolderItems.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 text-center">Collections</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {sortedFolderItems.map((item: { slug: string; fullSlug: string; posts: Post[]; indexPost?: Post }, index: number) => {
                const folderName = item.slug;
                const folderTitle = item.indexPost?.metadata.title || 
                                   folderName.charAt(0).toUpperCase() + folderName.slice(1).replace(/-/g, ' ');
                
                // Use the excerpt from the index post if available
                let folderExcerpt = '';
                if (item.indexPost?.excerpt) {
                  // Strip HTML tags for safety
                  folderExcerpt = item.indexPost.excerpt.replace(/<[^>]*>/g, '');
                } else {
                  folderExcerpt = `${item.posts.length} ${item.posts.length === 1 ? 'post' : 'posts'}`;
                }
                
                // Get the path segments for the folder WITHOUT appending 'index'
                const folderPathSegments = item.fullSlug.split('/').slice(1);
                
                // Get the image from the index post if available
                const imagePath = item.indexPost?.metadata.image 
                  ? getImagePath(
                      item.indexPost.metadata.image, 
                      section, 
                      [...item.fullSlug.split('/').slice(1), 'index.md']
                    )
                  : DEFAULT_IMAGES.collection;
                
                return (
                  <div key={item.fullSlug} className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 p-1 flex justify-center" style={{ maxWidth: '280px', minWidth: '240px' }}>
                    <FolderCard 
                      slug={item.fullSlug} 
                      title={folderTitle} 
                      excerpt={folderExcerpt}
                      postCount={item.posts.length}
                      imagePath={imagePath}
                      section={section}
                      folderSlug={folderPathSegments}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Render direct child posts SECOND */}
        {sortedDirectChildPosts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 text-center">Posts</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {sortedDirectChildPosts.map((childPost: Post) => (
                <div key={childPost.slug} className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 p-1 flex justify-center" style={{ maxWidth: '280px', minWidth: '240px' }}>
                  <PostCard 
                    post={childPost} 
                    section={section}
                    showDate={true}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

interface FolderCardProps {
  slug: string;
  title: string;
  excerpt: string;
  postCount: number;
  imagePath: string;
  section: string;
  folderSlug: string[];
}

function FolderCard({ slug, title, excerpt, postCount, imagePath, section, folderSlug }: FolderCardProps) {
  // Strip .md extension from the URL
  const href = `/${slug.replace(/\.md$/, '')}`;
  
  // Check if the excerpt already contains the post count
  const hasPostCountInExcerpt = excerpt.includes(`${postCount} ${postCount === 1 ? 'post' : 'posts'}`);
  
  return (
    <div className="folder-card w-full relative group">
      <Link href={href} className="block">
        <div className="folder-card-image-container">
          <SafeImage 
            src={imagePath}
            alt={title || 'Collection image'}
            width={300}
            height={200}
            className="folder-card-image"
          />
        </div>
        <div className="folder-card-content">
          <h3 className="folder-card-title">{title}</h3>
          
          {!hasPostCountInExcerpt && (
            <p className="folder-card-count">{postCount} {postCount === 1 ? 'post' : 'posts'}</p>
          )}
          
          {excerpt && (
            <p className="folder-card-description">{excerpt}</p>
          )}
          
          <div className="folder-card-action">
            <span>Browse collection</span>
            <span className="folder-card-arrow">→</span>
          </div>
        </div>
      </Link>

      <div className="card-share-button">
        <SocialShare
          title={title}
          description={excerpt}
          isCircular={true}
          isCompact={true}
        />
      </div>
    </div>
  );
} 
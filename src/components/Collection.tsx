import React from 'react';
import { Post } from '@/lib/content';
import PostCard from './PostCard';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SocialShare from './SocialShare';

interface CollectionProps {
  post: Post;
}

export default function Collection({ post }: CollectionProps) {
  const { childPosts } = post;
  
  if (!childPosts) {
    return null;
  }
  
  // Get the section from the post slug
  const section = post.slug.split('/')[0];
  
  // Filter out index posts
  const nonIndexPosts = childPosts.filter(p => !p.isIndex);
  
  // Group posts by their immediate parent folder
  const postsByFolder = nonIndexPosts.reduce((acc, post) => {
    const relativePath = post.slug.replace(`${section}/`, '');
    if (relativePath.includes('/')) {
      const folderName = relativePath.split('/')[0];
      // Skip if this folder is the same as the section
      if (folderName === section) {
        return acc;
      }
      if (!acc[folderName]) {
        acc[folderName] = [];
      }
      acc[folderName].push(post);
    }
    return acc;
  }, {} as Record<string, Post[]>);

  // Create folder items
  const folders = Object.entries(postsByFolder).map(([folderSlug, folderPosts]) => {
    const folderIndexPost = childPosts.find(p => p.slug === `${section}/${folderSlug}/index`);
    const title = folderIndexPost?.metadata.title || 
      folderSlug.charAt(0).toUpperCase() + folderSlug.slice(1).replace(/-/g, ' ');
    
    let excerpt = '';
    if (folderIndexPost?.metadata.description) {
      excerpt = folderIndexPost.metadata.description;
    } else if (folderIndexPost?.excerpt) {
      excerpt = folderIndexPost.excerpt;
    } else {
      excerpt = `${folderPosts.length} ${folderPosts.length === 1 ? 'post' : 'posts'}`;
    }

    return {
      slug: folderSlug,
      fullSlug: `${section}/${folderSlug}`,
      title,
      excerpt,
      postCount: folderPosts.length,
      imagePath: folderIndexPost?.metadata.image || '/images/default-collection.jpg',
      section,
      folderSlug: [folderSlug],
      indexPost: folderIndexPost
    };
  });

  // Get direct child posts (not in subfolders)
  const directPosts = nonIndexPosts.filter(post => {
    const relativePath = post.slug.replace(`${section}/`, '');
    return !relativePath.includes('/');
  });

  return (
    <div className="container mx-auto px-4 max-w-6xl">
      {/* Render folder collections first */}
      {folders.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 text-center">Collections</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {folders.map((folder, index) => (
              <div key={folder.fullSlug} className="card-wrapper">
                <div className="folder-card folder-card-stacked w-full relative group">
                  <Link href={`/${folder.fullSlug}`} className="block">
                    <div className="folder-card-stack-effect"></div>
                    <div className="folder-card-image-container">
                      <SafeImage 
                        src={folder.imagePath}
                        alt={folder.title || 'Collection image'}
                        width={600}
                        height={400}
                        className="folder-card-image"
                      />
                    </div>
                    <div className="folder-card-content">
                      <h3 className="folder-card-title">{folder.title}</h3>
                      <p className="folder-card-description">{folder.excerpt}</p>
                      <div className="folder-card-action">
                        <span>Browse collection</span>
                        <span className="folder-card-arrow">→</span>
                      </div>
                    </div>
                  </Link>
                  <div className="card-share-button">
                    <SocialShare
                      title={folder.title}
                      description={folder.excerpt}
                      tags={folder.indexPost?.metadata.tags}
                      isCircular={true}
                      isCompact={true}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Render posts */}
      {directPosts.length > 0 && (
        <div className="mb-8">
          {folders.length > 0 && (
            <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 text-center">Posts</h2>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {directPosts.map((post) => (
              <div key={post.slug} className="w-full">
                <PostCard 
                  post={post} 
                  section={section} 
                  showDate={false}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 
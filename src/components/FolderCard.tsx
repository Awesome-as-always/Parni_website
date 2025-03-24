'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SocialShare from './SocialShare';
import { Post } from '@/lib/content';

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

interface FolderCardProps {
  item: {
    slug: string;
    fullSlug: string;
    posts: Post[];
    indexPost?: Post;
  };
  section: string;
  defaultImage: string;
}

export default function FolderCard({ item, section, defaultImage }: FolderCardProps) {
  const folderTitle = item.indexPost?.metadata.title || 
    item.slug.charAt(0).toUpperCase() + item.slug.slice(1).replace(/-/g, ' ');
  
  const postCount = item.posts.length;
  const folderExcerpt = item.indexPost?.excerpt?.replace(/<[^>]*>/g, '') || 
    item.indexPost?.metadata.description;
  
  const imagePath = item.indexPost?.metadata.image 
    ? getImagePath(item.indexPost.metadata.image, section, item.indexPost)
    : defaultImage;

  function getImagePath(imagePath: string | undefined, section: string, post: Post): string {
    if (!imagePath) {
      if (section && DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]) {
        return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
      }
      return DEFAULT_IMAGES.post;
    }

    // If the image path is already absolute or a URL, return it as is
    if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
      return imagePath;
    }

    // Remove any './' prefix from the image path
    const cleanImagePath = imagePath.replace(/^\.\//, '');

    // Get the directory path from the slug
    const slugSegments = post.slug.split('/');
    const dirPath = slugSegments.slice(0, -1).join('/');

    // If we have a directory path, join it with the image path
    if (dirPath) {
      return `/${dirPath}/${cleanImagePath}`;
    }
    
    // If no directory path, the image is at the section root
    return `/${section}/${cleanImagePath}`;
  }

  return (
    <div className="folder-card folder-card-stacked w-full h-full relative group">
      <Link href={`/${item.fullSlug}`} className="block h-full">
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
          {folderExcerpt && (
            <p className="folder-card-description">{folderExcerpt}</p>
          )}
          <div className="folder-card-action">
            <span>Browse {postCount} {postCount === 1 ? 'post' : 'posts'}</span>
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
  );
} 
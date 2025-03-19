'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { formatDate } from '@/lib/utils/dates';
import SocialShare from './SocialShare';

// Default images for different content types
const DEFAULT_IMAGES = {
  post: '/images/default-post.jpg',
  collection: '/images/default-collection.jpg',
  section: {
    blog: '/images/default-blog.jpg',
    fiction: '/images/default-fiction.jpg',
    musings: '/images/default-musings.jpg',
    projects: '/images/default-projects.jpg',
    about: '/images/default-about.jpg',
  }
};

// Move getImagePath inside the component
function getImagePath(imagePath: string | undefined, section: string, subfolder?: string): string {
  if (!imagePath) {
    // Return default image based on section
    return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
  }
  
  // If the image path is absolute (starts with /), use it as is
  if (imagePath.startsWith('/')) {
    return imagePath;
  }
  
  // If the image path is relative, make it relative to the current folder
  if (imagePath.startsWith('./')) {
    // For paths like ./images/image.png, we need to make them relative to the current folder
    const imageName = imagePath.substring(2); // Remove './'
    
    // If we have a subfolder, include it in the path
    if (subfolder) {
      // Convert hyphens back to underscores for the file system path
      const folderName = subfolder.replace(/-/g, '_');
      
      // Make sure we don't duplicate the section name in the path
      if (folderName === section) {
        return `/${section}/${imageName}`;
      }
      
      return `/${section}/${folderName}/${imageName}`;
    }
    
    // Otherwise, just make it relative to the section
    return `/${section}/${imageName}`;
  }
  
  // Otherwise, assume it's relative to the section
  return `/${section}/${imagePath}`;
}

interface PostCardProps {
  post: any;
  section: string;
  showDate?: boolean;
}

export default function PostCard({ post, section, showDate = true }: PostCardProps) {
  const imagePath = getImagePath(post.metadata.image, section);
  
  // Remove section prefix from slug if it exists to avoid duplication
  const slug = post.slug.startsWith(`${section}/`) ? post.slug.substring(section.length + 1) : post.slug;
  
  return (
    <div className="card-wrapper">
      <div className="post-card w-full relative group">
        <Link href={`/${section}/${slug}`} className="block">
          <div className="post-card-image-container">
            <SafeImage 
              src={imagePath}
              alt={post.metadata.title || 'Post image'}
              width={300}
              height={200}
              className="post-card-image"
            />
          </div>
          <div className="post-card-content">
            <h3 className="post-card-title">{post.metadata.title}</h3>
            {showDate && post.metadata.date && (
              <p className="post-card-date">{formatDate(post.metadata.date)}</p>
            )}
            {post.metadata.description && (
              <p className="post-card-description">{post.metadata.description}</p>
            )}
          </div>
        </Link>
        
        <div className="card-share-button absolute top-2 right-2">
          <SocialShare
            title={post.metadata.title}
            description={post.metadata.description}
            tags={post.metadata.tags}
            shareBlurbs={post.metadata.shareBlurbs}
            isCompact={true}
          />
        </div>
      </div>
    </div>
  );
} 
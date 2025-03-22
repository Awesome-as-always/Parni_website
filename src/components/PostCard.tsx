'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { formatDate } from '@/lib/utils/dates';
import SocialShare from './SocialShare';
import { Post } from '@/lib/content';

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
function getImagePath(imagePath: string | undefined, section: string, post: Post): string {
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
  const slugSegments = post.slug.split('/').slice(1);
  const dirPath = slugSegments
    .slice(0, -1) // Remove the markdown file name
    .map((s: string) => s.replace(/-/g, '_'));

  // Build the path relative to the markdown file's location
  return `/${[section, ...dirPath, cleanImagePath].join('/')}`;
}

interface PostCardProps {
  post: any;
  section: string;
  showDate?: boolean;
}

export default function PostCard({ post, section, showDate = true }: PostCardProps) {
  const imagePath = getImagePath(post.metadata.image, section, post);
  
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
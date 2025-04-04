'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { formatDate } from '@/lib/utils/dates';
import SocialShare from './SocialShare';
import { Post } from '@/lib/content';
import { DEFAULT_IMAGES } from '@/lib/constants';

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

// Move getImagePath inside the component
function getImagePath(coverImage: CoverImage | string | undefined, fallbackImage: string | undefined, section: string, post: Post): string {
  // Handle coverImage object or string
  const imageUrl = typeof coverImage === 'string' ? coverImage : coverImage?.url;
  
  if (!imageUrl && !fallbackImage) {
    if (section && DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]) {
      return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
    }
    return DEFAULT_IMAGES.post;
  }

  const imagePath = imageUrl || fallbackImage;
  
  // If the image path is already absolute or a URL, return it as is
  if (imagePath?.startsWith('/') || imagePath?.startsWith('http')) {
    return imagePath;
  }

  // Remove any './' prefix from the image path
  const cleanImagePath = (imagePath || '').replace(/^\.\//, '');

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

interface PostCardProps {
  post: Post;
  section: string;
  showDate?: boolean;
  imagePath?: string;
}

export default function PostCard({ post, section, showDate = true, imagePath }: PostCardProps) {
  const title = post.metadata.title;
  const excerpt = post.excerpt?.replace(/<[^>]*>/g, '') || post.metadata.description;
  const date = post.metadata.date;
  
  // Use provided imagePath or fall back to post's image
  const coverImage = post.metadata.coverImage;
  const finalImagePath = imagePath || (coverImage 
    ? (typeof coverImage === 'string' ? coverImage : coverImage.url)
    : post.metadata.image) || '/images/default-post.jpg';

  // Get the alt text from coverImage if it's an object, otherwise use the title
  const imageAlt = typeof coverImage === 'object' && coverImage?.alt 
    ? coverImage.alt 
    : title;

  return (
    <div className="post-card w-full h-full relative group">
      <Link href={`/${post.slug}`} className="block h-full">
        <div className="post-card-image-container">
          <SafeImage 
            src={finalImagePath}
            alt={imageAlt || 'Post image'}
            width={300}
            height={200}
            className="post-card-image"
          />
        </div>
        <div className="post-card-content">
          <h3 className="post-card-title">{title}</h3>
          {excerpt && (
            <p className="post-card-description">{excerpt}</p>
          )}
          {showDate && date && (
            <div className="post-card-date">
              {formatDate(date)}
            </div>
          )}
        </div>
      </Link>
      
      <div className="card-share-button">
        <SocialShare
          title={title}
          description={excerpt}
          tags={post.metadata.tags}
          isCircular={true}
          isCompact={true}
        />
      </div>
    </div>
  );
} 
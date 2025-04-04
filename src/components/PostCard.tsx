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
  post: Post & {
    metadata: {
      coverImage?: CoverImage | string;
      image?: string;
      title: string;
      date?: string;
      description?: string;
      tags?: string[];
      shareBlurbs?: {
        facebook?: string;
        twitter?: string;
        linkedin?: string;
      };
    };
  };
  section: string;
  showDate?: boolean;
}

export default function PostCard({ post, section, showDate = true }: PostCardProps) {
  const imagePath = getImagePath(post.metadata.coverImage, post.metadata.image, section, post);
  const imageAlt = typeof post.metadata.coverImage === 'object' 
    ? post.metadata.coverImage.alt 
    : post.metadata.title;
  
  // Remove section prefix from slug if it exists to avoid duplication
  const slug = post.slug.startsWith(`${section}/`) ? post.slug.substring(section.length + 1) : post.slug;
  
  return (
    <div className="post-card w-full h-full relative group">
      <Link href={`/${section}/${slug}`} className="block h-full">
        <div className="post-card-image-container w-full aspect-[3/2] relative overflow-hidden">
          <SafeImage 
            src={imagePath}
            alt={imageAlt || 'Post image'}
            fill={true}
            className="post-card-image object-cover"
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
      
      <div className="card-share-button">
        <SocialShare
          title={post.metadata.title}
          description={post.metadata.description}
          tags={post.metadata.tags}
          shareBlurbs={post.metadata.shareBlurbs}
          isCompact={true}
        />
      </div>
    </div>
  );
} 
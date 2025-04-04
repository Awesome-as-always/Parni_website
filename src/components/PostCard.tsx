'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { formatDate } from '@/lib/utils/dates';
import { resolveImagePath } from '@/lib/utils/paths';
import SocialShare from './SocialShare';
import { Post } from '@/lib/content';
import { DEFAULT_IMAGES } from '@/lib/constants';

interface PostCardProps {
  post: Post;
  section: string;
  showDate?: boolean;
  imagePath?: string;
}

export default function PostCard({ post, section, showDate = true, imagePath }: PostCardProps) {
  // Handle potentially undefined metadata
  if (!post || !post.metadata) {
    console.error('PostCard received invalid post:', post);
    return null;
  }

  const title = post.metadata.title || 'Untitled';
  const excerpt = post.excerpt?.replace(/<[^>]*>/g, '') || post.metadata.description;
  const date = post.metadata.date;
  
  // Use provided imagePath or fall back to post's coverImage/image
  const finalImagePath = imagePath || resolveImagePath(
    post.metadata.coverImage || post.metadata.image,
    post,
    section
  );

  // Get alt text from coverImage if it's an object, otherwise use title
  const imageAlt = typeof post.metadata.coverImage === 'object' && post.metadata.coverImage?.alt 
    ? post.metadata.coverImage.alt 
    : title;

  return (
    <div className="post-card w-full h-full relative group">
      <Link href={`/${post.slug}`} className="block h-full">
        <div className="post-card-image-container">
          <SafeImage 
            src={finalImagePath}
            alt={imageAlt}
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
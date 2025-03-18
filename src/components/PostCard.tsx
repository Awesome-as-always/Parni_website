'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { formatDate } from '@/lib/utils/dates';
import SocialShare from './SocialShare';

interface PostCardProps {
  post: any;
  section: string;
  getImagePath: (imagePath: string | undefined, section: string) => string;
}

export default function PostCard({ post, section, getImagePath }: PostCardProps) {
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
            {post.metadata.date && (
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
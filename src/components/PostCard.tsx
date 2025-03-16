'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';

interface PostCardProps {
  post: any;
  section: string;
  getImagePath: (imagePath: string | undefined, section: string) => string;
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export default function PostCard({ post, section, getImagePath }: PostCardProps) {
  const imagePath = getImagePath(post.metadata.image, section);
  
  // Remove section prefix from slug if it exists to avoid duplication
  const slug = post.slug.startsWith(`${section}/`) ? post.slug.substring(section.length + 1) : post.slug;
  
  return (
    <div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 p-2 flex justify-center" style={{ maxWidth: '320px', minWidth: '280px' }}>
      <Link href={`/${section}/${slug}`} className="post-card w-full">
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
    </div>
  );
} 
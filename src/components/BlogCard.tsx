'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils/dates';
import SocialShare from './SocialShare';

interface BlogPost {
  metadata: {
    title: string;
    description?: string;
    date?: string;
    categories?: string[];
    tags?: string[];
    shareBlurbs?: {
      twitter?: string;
      facebook?: string;
      linkedin?: string;
    };
  };
  url: string;
  childPosts?: BlogPost[];
  displayStyle?: string;
}

interface BlogCardProps {
  post: BlogPost;
  compact?: boolean;
}

export default function BlogCard({ post, compact = false }: BlogCardProps) {
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div className="card-wrapper">
      <div
        className="post-card w-full relative group"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <Link href={post.url} className="block">
          <div className="post-card-content h-full">
            <h3 className="post-card-title">{post.metadata.title}</h3>
            {!compact && post.metadata.description && (
              <p className="post-card-description">{post.metadata.description}</p>
            )}
            <div className="text-sm mt-auto text-gray-400">
              {post.metadata.date && (
                <span className="post-card-date">{formatDate(post.metadata.date)}</span>
              )}
              {post.metadata.categories && post.metadata.categories.length > 0 && (
                <span className="ml-4 text-xs">
                  {post.metadata.categories.join(', ')}
                </span>
              )}
            </div>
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
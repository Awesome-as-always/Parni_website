'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SocialShare from './SocialShare';

interface FolderCardProps {
  slug: string;
  title: string;
  excerpt: string;
  postCount: number;
  imagePath: string;
  section: string;
  folderSlug: string[];
}

export default function FolderCard({ 
  slug, 
  title, 
  excerpt, 
  postCount, 
  imagePath, 
  section, 
  folderSlug 
}: FolderCardProps) {
  // Strip .md extension from the URL
  const href = `/${slug.replace(/\.md$/, '')}`;
  
  // Check if the excerpt already contains the post count
  const hasPostCountInExcerpt = excerpt.includes(`${postCount} ${postCount === 1 ? 'post' : 'posts'}`);
  
  return (
    <div className="folder-card w-full relative group">
      <Link href={href} className="block">
        <div className="folder-card-image-container">
          <SafeImage 
            src={imagePath}
            alt={title || 'Collection image'}
            width={300}
            height={200}
            className="folder-card-image"
          />
        </div>
        <div className="folder-card-content">
          <h3 className="folder-card-title">{title}</h3>
          
          {!hasPostCountInExcerpt && (
            <p className="folder-card-count">{postCount} {postCount === 1 ? 'post' : 'posts'}</p>
          )}
          
          {excerpt && (
            <p className="folder-card-description">{excerpt}</p>
          )}
          
          <div className="folder-card-action">
            <span>Browse collection</span>
            <span className="folder-card-arrow">→</span>
          </div>
        </div>
      </Link>

      {/* Share button that appears on hover */}
      <div className="absolute top-0 right-0 -mt-6 -mr-6 z-[9999] transition-all duration-300
        opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100
        sm:group-hover:translate-y-0 sm:translate-y-[-1rem]"
      >
        <SocialShare
          title={title}
          description={excerpt}
          shareBlurbs={{}}
        />
      </div>
    </div>
  );
} 
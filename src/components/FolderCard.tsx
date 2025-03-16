'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';

interface FolderCardProps {
  slug: string;
  title: string;
  excerpt: string;
  postCount: number;
  imagePath: string;
  section: string;
  folderSlug: string[];
}

export default function FolderCard({ slug, title, excerpt, postCount, imagePath, section }: FolderCardProps) {
  // Remove section prefix from slug if it exists to avoid duplication
  const cleanSlug = slug.startsWith(`${section}/`) ? slug.substring(section.length + 1) : slug;
  
  return (
    <div className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 p-1 flex justify-center" style={{ maxWidth: '280px', minWidth: '240px' }}>
      <Link href={`/${section}/${cleanSlug}`} className="post-card w-full">
        <div className="post-card-image-container">
          <SafeImage 
            src={imagePath}
            alt={title || 'Folder image'}
            width={300}
            height={200}
            className="post-card-image"
          />
        </div>
        <div className="post-card-content">
          <h3 className="post-card-title">{title}</h3>
          <p className="post-card-description">{excerpt}</p>
          <p className="post-card-count">{postCount} {postCount === 1 ? 'post' : 'posts'}</p>
        </div>
      </Link>
    </div>
  );
} 
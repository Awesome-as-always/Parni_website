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

export default function FolderCard({ slug, title, excerpt, postCount, imagePath, section }: FolderCardProps) {
  // Remove section prefix from slug if it exists to avoid duplication
  const cleanSlug = slug.startsWith(`${section}/`) ? slug.substring(section.length + 1) : slug;
  
  return (
    <div className="card-wrapper">
      <div className="folder-card folder-card-stacked w-full relative group">
        <Link href={`/${section}/${cleanSlug}`} className="block">
          <div className="folder-card-stack-effect"></div>
          <div className="folder-card-image-container">
            <SafeImage 
              src={imagePath}
              alt={title || 'Folder image'}
              width={300}
              height={200}
              className="folder-card-image"
            />
          </div>
          <div className="folder-card-content">
            <h3 className="folder-card-title">{title}</h3>
            <p className="folder-card-description">{excerpt}</p>
            <p className="folder-card-count">{postCount} {postCount === 1 ? 'post' : 'posts'}</p>
            <div className="folder-card-action">
              <span>Browse collection</span>
              <span className="folder-card-arrow">→</span>
            </div>
          </div>
        </Link>
        
        <div className="card-share-button absolute top-2 right-2">
          <SocialShare
            title={title}
            description={excerpt}
            isCompact={true}
          />
        </div>
      </div>
    </div>
  );
} 
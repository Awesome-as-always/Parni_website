'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SocialShare from './SocialShare';
import { Post } from '@/lib/content';
import { DEFAULT_IMAGES } from '@/lib/constants';

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

interface FolderCardProps {
  item: {
    slug: string;
    fullSlug: string;
    posts: Post[];
    indexPost?: Post;
  };
  section: string;
  defaultImage: string;
  getImagePath?: (coverImage: CoverImage | string | undefined, fallbackImage: string | undefined, section: string, fullSlug: string) => string;
}

export default function FolderCard({ item, section, defaultImage, getImagePath }: FolderCardProps) {
  const folderTitle = item.indexPost?.metadata.title || 
    item.slug.charAt(0).toUpperCase() + item.slug.slice(1).replace(/-/g, ' ');
  
  const postCount = item.posts.length;
  const folderExcerpt = item.indexPost?.excerpt?.replace(/<[^>]*>/g, '') || 
    item.indexPost?.metadata.description;
  
  // Get image path from coverImage first, then fall back to image
  const coverImage = item.indexPost?.metadata.coverImage;
  let imagePath;
  
  if (getImagePath) {
    imagePath = getImagePath(coverImage, item.indexPost?.metadata.image, section, item.fullSlug);
  } else {
    // Fallback to default image path resolution if getImagePath not provided
    imagePath = coverImage 
      ? (typeof coverImage === 'string' ? coverImage : coverImage.url)
      : (item.indexPost?.metadata.image || defaultImage);

    // Handle relative paths
    if (imagePath && !imagePath.startsWith('/') && !imagePath.startsWith('http')) {
      const cleanImagePath = imagePath.replace(/^\.\//, '');
      imagePath = `/${item.fullSlug}/${cleanImagePath}`;
    }
  }

  // Get the alt text from coverImage if it's an object, otherwise use the folder title
  const imageAlt = typeof coverImage === 'object' && coverImage?.alt 
    ? coverImage.alt 
    : folderTitle;

  return (
    <div className="folder-card folder-card-stacked w-full h-full relative group">
      <Link href={`/${item.fullSlug}`} className="block h-full">
        <div className="folder-card-image-container">
          <div className="folder-card-stack-effect"></div>
          <SafeImage 
            src={imagePath}
            alt={imageAlt || 'Collection image'}
            width={300}
            height={200}
            className="folder-card-image"
          />
        </div>
        <div className="folder-card-content">
          <h3 className="folder-card-title">{folderTitle}</h3>
          {folderExcerpt && (
            <p className="folder-card-description">{folderExcerpt}</p>
          )}
          <div className="folder-card-action">
            <span>Browse {postCount} {postCount === 1 ? 'post' : 'posts'}</span>
            <span className="folder-card-arrow">→</span>
          </div>
        </div>
      </Link>
      
      <div className="card-share-button">
        <SocialShare
          title={folderTitle}
          description={folderExcerpt}
          tags={item.indexPost?.metadata.tags}
          isCircular={true}
          isCompact={true}
        />
      </div>
    </div>
  );
} 
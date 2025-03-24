'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SocialShare from './SocialShare';
import { Post } from '@/lib/content';
import { DEFAULT_IMAGES } from '@/lib/constants';

interface FolderCardProps {
  item: {
    slug: string;
    fullSlug: string;
    posts: Post[];
    indexPost?: Post;
  };
  section: string;
  defaultImage: string;
}

export default function FolderCard({ item, section, defaultImage }: FolderCardProps) {
  const folderTitle = item.indexPost?.metadata.title || 
    item.slug.charAt(0).toUpperCase() + item.slug.slice(1).replace(/-/g, ' ');
  
  const postCount = item.posts.length;
  const folderExcerpt = item.indexPost?.excerpt?.replace(/<[^>]*>/g, '') || 
    item.indexPost?.metadata.description;
  
  const imagePath = item.indexPost?.metadata.image 
    ? getImagePath(item.indexPost.metadata.image, section, item.indexPost)
    : defaultImage;

  function getImagePath(imagePath: string | undefined, section: string, post: Post): string {
    if (!imagePath) {
      if (section && DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]) {
        return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
      }
      return DEFAULT_IMAGES.post;
    }

    // If the image path is already absolute or a URL, return it as is
    if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
      return imagePath;
    }

    // Remove any './' prefix from the image path
    const cleanImagePath = imagePath.replace(/^\.\//, '');

    // For relative paths in a post's directory, use the full slug
    // This ensures we look in the correct directory for the image
    return `/${post.slug}/${cleanImagePath}`;
  }

  return (
    <div className="folder-card folder-card-stacked w-full h-full relative group">
      <Link href={`/${item.fullSlug}`} className="block h-full">
        <div className="folder-card-image-container">
          <div className="folder-card-stack-effect"></div>
          <SafeImage 
            src={imagePath}
            alt={folderTitle || 'Collection image'}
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
'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import SocialShare from './SocialShare';
import { Post } from '@/lib/content';
import { DEFAULT_IMAGES } from '@/lib/constants';
import { resolveImagePath } from '@/lib/utils/paths';

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

interface FolderCardProps {
  item: {
    type: 'folder';
    fullSlug: string;
    slug: string;
    posts: Post[];
    indexPost?: Post;
    title?: string;
    name?: string;
    path: string;
  };
  section: string;
  defaultImage?: string;
}

export default function FolderCard({ item, section, defaultImage }: FolderCardProps) {
  // Ensure title is always defined by falling back to slug
  const title = item.title || item.name || item.fullSlug.split('/').pop()?.replace(/-/g, ' ') || 'Untitled';
  const description = item.indexPost?.excerpt || item.indexPost?.metadata.description;

  // Create a properly typed mock Post object for when indexPost is undefined
  const mockPost: Post = {
    slug: item.fullSlug,
    path: item.fullSlug.split('/'),
    content: '',
    html: '',
    excerpt: '',
    metadata: {
      title: title,
      date: new Date().toISOString()
    },
    isIndex: false,
    childPosts: [],
    childSlugs: [],
    displayStyle: 'standard'
  };

  // Use resolveImagePath for consistent image path resolution
  const finalImagePath = resolveImagePath(
    item.indexPost?.metadata.coverImage || item.indexPost?.metadata.image || defaultImage,
    item.indexPost || mockPost,
    section
  );

  // Get alt text from coverImage if it's an object, otherwise use title
  const imageAlt = typeof item.indexPost?.metadata.coverImage === 'object' 
    && item.indexPost.metadata.coverImage?.alt
    ? item.indexPost.metadata.coverImage.alt
    : title;

  const postCount = item.posts.length;
  const folderExcerpt = item.indexPost?.excerpt?.replace(/<[^>]*>/g, '') || 
    item.indexPost?.metadata.description;

  return (
    <div className="folder-card folder-card-stacked w-full h-full relative group">
      <Link href={`/${item.fullSlug}`} className="block h-full">
        <div className="folder-card-image-container">
          <div className="folder-card-stack-effect"></div>
          <SafeImage 
            src={finalImagePath}
            alt={imageAlt || 'Folder image'}
            width={300}
            height={200}
            className="folder-card-image"
          />
        </div>
        <div className="folder-card-content">
          <h3 className="folder-card-title">{title}</h3>
          {description && (
            <p className="folder-card-description">{description}</p>
          )}
          <div className="folder-card-action">
            <span>Browse {postCount} {postCount === 1 ? 'post' : 'posts'}</span>
            <span className="folder-card-arrow">→</span>
          </div>
        </div>
      </Link>
      
      <div className="card-share-button">
        <SocialShare
          title={title}
          description={folderExcerpt}
          tags={item.indexPost?.metadata.tags}
          isCircular={true}
          isCompact={true}
        />
      </div>
    </div>
  );
} 
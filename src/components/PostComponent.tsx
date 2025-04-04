'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils/dates';
import { Post } from '@/lib/content';
import SafeHTML from '@/components/SafeHTML';
import TableOfContents from '@/components/TableOfContents';
import DynamicChatRenderer from '@/components/DynamicChatRenderer';
import HeroImage from '@/components/images/HeroImage';
import { DEFAULT_IMAGES } from '@/lib/constants';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';
import { Navigation } from '@/components/Navigation';
import styles from '@/components/Navigation.module.css';

interface Author {
  name: string;
  title?: string;
  image?: string;
}

interface PostComponentProps {
  post: Post;
}

// Helper function to get image path
function getImagePath(imagePath: string | undefined, section: string, slugSegments: string[]): string {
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

  // Get the directory path from the slug segments
  const dirPath = [section, ...slugSegments.slice(0, -1)].join('/');

  // Special case for nursery rhymes - they all share the same images folder
  if (dirPath.includes('growing_corner/actually_useful_nursery_rhymes') && cleanImagePath.includes('images/')) {
    const filename = cleanImagePath.split('images/').pop() || '';
    // Use the parent directory that contains the images folder
    return `/docs/musings/growing_corner/actually_useful_nursery_rhymes/images/${filename}`;
  }

  // If we have a directory path and the image path includes 'images/',
  if (dirPath && cleanImagePath.includes('images/')) {
    // Extract the filename and ensure we have the full path from the root
    const filename = cleanImagePath.split('images/').pop() || '';
    return `/${dirPath}/images/${filename}`;
  }

  // If the path starts with the section name, don't add it again
  if (cleanImagePath.startsWith(`${section}/`)) {
    return `/${cleanImagePath}`;
  }
  
  // For other cases, assume the image is relative to the section root
  return `/${section}/${cleanImagePath}`;
}

export default function PostComponent({ post }: PostComponentProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const { isVisible } = useFloatingVisibility({ 
    scrollThreshold: 100,
    mobileTimeout: 0,
    behavior: 'fade'
  });

  const section = post.slug.split('/')[0];
  const slugSegments = post.slug.split('/').slice(1);
  
  // Handle both coverImage and image properties
  const coverImage = post.metadata.coverImage;
  const imagePath = coverImage 
    ? (typeof coverImage === 'object' ? getImagePath(coverImage.url, section, slugSegments) : getImagePath(coverImage, section, slugSegments))
    : (post.metadata.image ? getImagePath(post.metadata.image, section, slugSegments) : DEFAULT_IMAGES.post);

  const imageAlt = typeof coverImage === 'object' ? coverImage.alt : post.metadata.title;
  
  const renderAsChat = post.metadata.render_as === 'chat';
  
  return (
    <div className="post-content-wrapper relative">
      <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
        {/* Navigation Component for TOC */}
        <div className={`transition-opacity duration-200 ${tocOpen || isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <Navigation
            type="toc"
            isOpen={tocOpen}
            onToggle={() => setTocOpen(!tocOpen)}
          >
            <div className="flex flex-col h-full">
              <div className={styles['nav-panel-header']}>
                <span className="font-semibold text-gray-900 dark:text-gray-100">Contents</span>
              </div>
              <div className={styles['nav-panel-content']}>
                <TableOfContents 
                  content={post.html} 
                  onLinkClick={undefined}
                />
              </div>
            </div>
          </Navigation>
        </div>

        <article className="bg-white dark:bg-gray-900 overflow-hidden">
          <div className="pt-4 sm:pt-6">
            <header className="mb-6 text-center">
              <h1 className="text-4xl sm:text-5xl font-bold mb-2 text-gray-900 dark:text-gray-50">
                {post.metadata.title}
              </h1>
              
              <div className="text-sm text-gray-600 dark:text-gray-300">
                <div className="mb-1">
                  <Link 
                    href={post.metadata.authorUrl || '/about'} 
                    className="text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    {typeof post.metadata.author === 'object' && post.metadata.author !== null
                      ? post.metadata.author.name
                      : (post.metadata.authors || 
                         (typeof post.metadata.author === 'string' ? post.metadata.author : 'Ian Derrington'))}
                  </Link>
                </div>
                {post.metadata.date && (
                  <span className="text-gray-500 dark:text-gray-400">
                    {formatDate(post.metadata.date)}
                  </span>
                )}
              </div>
            </header>

            {/* Show image if either coverImage or image exists */}
            {(post.metadata.coverImage || post.metadata.image) && (
              <div className="mb-6 -mx-4 sm:-mx-6">
                <HeroImage 
                  src={imagePath} 
                  alt={imageAlt || post.metadata.title}
                  className="w-full max-w-3xl mx-auto"
                />
              </div>
            )}

            <div className="prose prose-lg max-w-none dark:prose-invert text-left dark:text-gray-200">
              {renderAsChat ? (
                <div className="chat-container">
                  <DynamicChatRenderer 
                    content={post.html}
                    config={post.metadata.storyConfig}
                  />
                </div>
              ) : (
                <SafeHTML html={post.html} />
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
} 
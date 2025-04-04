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
import { resolveImagePath } from '@/lib/utils/paths';

interface PostComponentProps {
  post: Post;
  section: string;
}

export default function PostComponent({ post, section }: PostComponentProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const { isVisible } = useFloatingVisibility({ 
    scrollThreshold: 100,
    mobileTimeout: 0,
    behavior: 'fade'
  });

  const { title, description, date, coverImage, image } = post.metadata;
  
  // Use the centralized image path resolver
  const finalImagePath = resolveImagePath(coverImage || image, post, section);
  
  // Get alt text from coverImage if it's an object, otherwise use title
  const imageAlt = typeof coverImage === 'object' && coverImage?.alt 
    ? coverImage.alt 
    : title;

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
                {title}
              </h1>
              
              <div className="text-sm text-gray-600 dark:text-gray-300">
                <div className="mb-1">
                  <Link 
                    href={post.metadata.authorUrl || '/about'} 
                    className="text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    {typeof post.metadata.author === 'object' && post.metadata.author.name
                      ? post.metadata.author.name
                      : (typeof post.metadata.author === 'string' 
                          ? post.metadata.author 
                          : post.metadata.authors || 'Ian Derrington')}
                  </Link>
                </div>
                {date && (
                  <span className="text-gray-500 dark:text-gray-400">
                    {formatDate(date)}
                  </span>
                )}
              </div>
            </header>

            {finalImagePath && (
              <div className="mb-6 -mx-4 sm:-mx-6">
                <HeroImage 
                  src={finalImagePath} 
                  alt={imageAlt || 'Post image'}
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
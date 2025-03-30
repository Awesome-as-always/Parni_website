'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils/dates';
import { Post } from '@/lib/content';
import SafeHTML from '@/components/SafeHTML';
import TableOfContents from '@/components/TableOfContents';
import { BookOpen } from 'lucide-react';
import DynamicChatRenderer from '@/components/DynamicChatRenderer';
import HeroImage from '@/components/images/HeroImage';
import { DEFAULT_IMAGES } from '@/lib/constants';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';
import Header from '@/components/Header';
import { throttle } from 'lodash';

interface PostComponentProps {
  post: Post;
}

// Helper function to get image path (moved from page.tsx)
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

  // If we have a directory path, join it with the image path
  if (dirPath) {
    return `/${dirPath}/${cleanImagePath}`;
  }
  
  // If no directory path, the image is at the section root
  return `/${section}/${cleanImagePath}`;
}

export default function PostComponent({ post }: PostComponentProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const { isVisible, behavior } = useFloatingVisibility({ 
    scrollThreshold: 100,
    mobileTimeout: 0, // Disable auto-hide on mobile
    behavior: 'fade'
  });

  const section = post.slug.split('/')[0];
  const slugSegments = post.slug.split('/').slice(1);
  
  const imagePath = post.metadata.image 
    ? getImagePath(post.metadata.image, section, slugSegments)
    : DEFAULT_IMAGES.post;
  
  const renderAsChat = post.metadata.render_as === 'chat';
  
  return (
    <>
      {/* Floating TOC Button */}
      <button 
        onClick={() => setTocOpen(!tocOpen)}
        className={`
          fixed top-20 left-4 z-[60] p-2.5 rounded-full 
          bg-white/90 dark:bg-gray-800/90 shadow-lg
          hover:bg-gray-100 dark:hover:bg-gray-700
          backdrop-blur-sm transition-all duration-300
          ${behavior === 'slide' ? (isVisible ? 'translate-y-0' : '-translate-y-full') : 
            (isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none')}
        `}
        aria-label="Toggle table of contents"
      >
        <BookOpen size={20} className="text-gray-700 dark:text-gray-200" />
      </button>

      {/* TOC Overlay */}
      {tocOpen && (
        <div 
          className="fixed inset-0 z-[55] bg-black/40 backdrop-blur-sm"
          onClick={() => setTocOpen(false)}
        />
      )}

      {/* TOC Sidebar */}
      <div 
        className={`
          fixed left-0 top-0 bottom-0 w-[85%] max-w-[320px] 
          bg-white dark:bg-gray-800 shadow-lg z-[70]
          transform transition-transform duration-300 ease-in-out overflow-hidden
          ${tocOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full pt-16">
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <BookOpen size={18} className="text-gray-600 dark:text-gray-300" />
              <span className="font-semibold text-gray-900 dark:text-gray-100">Contents</span>
            </div>
            <button 
              onClick={() => setTocOpen(false)}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              aria-label="Close table of contents"
            >
              <svg className="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <TableOfContents 
              content={post.html} 
              onLinkClick={() => setTocOpen(false)}
            />
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="container mx-auto px-4 pt-16 pb-8 relative">
        <div className="flex flex-row gap-8 items-start">
          {/* Main Content */}
          <article className="flex-1 max-w-3xl mx-auto bg-white dark:bg-gray-900 rounded-lg overflow-hidden lg:shadow-lg lg:border lg:border-gray-100 dark:lg:border-gray-800">
            <div className="p-4 sm:p-8">
              <h1 className="text-3xl sm:text-4xl font-bold mb-4 text-center text-gray-900 dark:text-gray-50">
                {post.metadata.title}
              </h1>
              
              <div className="text-sm text-gray-600 dark:text-gray-300 mb-6 sm:mb-8 text-center">
                <div className="mb-2">
                  <Link 
                    href={post.metadata.authorUrl || '/about'} 
                    className="text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    {post.metadata.authors || 'Ian Derrington'}
                  </Link>
                </div>
                {post.metadata.date && (
                  <span className="text-gray-500 dark:text-gray-400">
                    {formatDate(post.metadata.date)}
                  </span>
                )}
              </div>

              {post.metadata.image && (
                <div className="mb-6 sm:mb-8 -mx-4 sm:-mx-8">
                  <HeroImage 
                    src={imagePath} 
                    alt={post.metadata.title}
                    className="w-full"
                  />
                </div>
              )}

              <div className="prose prose-sm sm:prose max-w-none dark:prose-invert text-left dark:text-gray-200">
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
    </>
  );
} 
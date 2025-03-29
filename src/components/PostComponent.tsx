'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils/dates';
import { Post } from '@/lib/content';
import SafeHTML from '@/components/SafeHTML';
import TableOfContents from '@/components/TableOfContents';
import { BookOpen } from 'lucide-react';
import DynamicChatRenderer from '@/components/DynamicChatRenderer';
import HeroImage from '@/components/images/HeroImage';
import { DEFAULT_IMAGES } from '@/lib/constants';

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
  const section = post.slug.split('/')[0];
  const slugSegments = post.slug.split('/').slice(1);
  
  const imagePath = post.metadata.image 
    ? getImagePath(post.metadata.image, section, slugSegments)
    : DEFAULT_IMAGES.post;
  
  const renderAsChat = post.metadata.render_as === 'chat';
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Mobile TOC Toggle Button */}
      <button 
        onClick={() => setTocOpen(!tocOpen)}
        className="lg:hidden fixed z-50 bottom-6 right-6 p-3 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-colors duration-200"
        aria-label="Toggle table of contents"
      >
        <BookOpen size={20} />
      </button>

      {/* Mobile TOC Overlay */}
      {tocOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setTocOpen(false)}
        />
      )}

      {/* Mobile TOC Sidebar */}
      <div 
        className={`
          lg:hidden fixed right-0 top-0 bottom-0 w-80 bg-white dark:bg-gray-800 shadow-lg z-50
          transform transition-transform duration-300 ease-in-out
          ${tocOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="p-4 h-full overflow-y-auto">
          <TableOfContents 
            content={post.html} 
            onLinkClick={() => setTocOpen(false)}
          />
        </div>
      </div>

      <article className="max-w-3xl mx-auto bg-white dark:bg-gray-900 rounded-lg shadow-lg overflow-hidden border border-gray-100 dark:border-gray-800">
        <div className="p-8">
          <h1 className="text-4xl font-bold mb-4 text-center text-gray-900 dark:text-gray-50">
            {post.metadata.title}
          </h1>
          
          <div className="text-sm text-gray-600 dark:text-gray-300 mb-8 text-center">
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
            <div className="mb-8 -mx-8">
              <HeroImage 
                src={imagePath} 
                alt={post.metadata.title}
              />
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-grow prose max-w-none dark:prose-invert text-left dark:text-gray-200">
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
            
            {/* Table of Contents - Desktop */}
            <div className="hidden lg:block w-64 shrink-0">
              <div className="sticky top-8">
                <TableOfContents content={post.html} />
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
} 
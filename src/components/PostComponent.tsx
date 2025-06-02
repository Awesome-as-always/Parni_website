'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils/dates';
import { Post } from '@/lib/content';
import SafeHTML from '@/components/SafeHTML';
import TableOfContents from '@/components/TableOfContents';
import DynamicChatRenderer from '@/components/DynamicChatRenderer';
import { DEFAULT_IMAGES } from '@/lib/constants';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';
import { Navigation } from '@/components/Navigation';
import styles from '@/components/Navigation.module.css';
import { MediaResolver } from '@/lib/utils/mediaResolver';
import Media from '@/components/media/Media';
import { MediaProps, MediaType } from '@/lib/types/media';
import { CoverMedia } from '@/lib/mediaUtils';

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

  // Simple, general solution:
  // If there's a directory path, resolve the relative path against it
  if (dirPath) {
    return `/${dirPath}/${cleanImagePath}`;
  }
  
  // If there's no directory path (root-level content),
  // resolve against the section
  return `/${section}/${cleanImagePath}`;
}

export default function PostComponent({ post }: PostComponentProps) {
  const [tocOpen, setTocOpen] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const tocRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  
  // Track scroll position to detect when header is shown/hidden
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      // Assuming header disappears after scrolling past 100px
      const isHeaderVisible = scrollY < 100;
      setHeaderVisible(isHeaderVisible);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    // Find the footer element and store its reference
    const footer = document.querySelector('footer');
    footerRef.current = footer as HTMLElement | null;
  }, []);

  const { isVisible } = useFloatingVisibility({ 
    scrollThreshold: 100,
    mobileTimeout: 0,
    footerRef,
    alwaysVisible: false
  });

  const handleTocLinkClick = () => {
    if (window.innerWidth < 768) {
      setTocOpen(false);
    }
  };
  
  // Handle scrolling to anchor IDs on initial page load
  useEffect(() => {
    // Handle initial page load anchor navigation
    const handleInitialAnchor = () => {
      if (typeof window === 'undefined') return;
      
      // Get the hash from the URL (without the # symbol)
      const hash = window.location.hash.replace('#', '');
      
      if (hash) {
        // Small delay to ensure the DOM is fully loaded
        setTimeout(() => {
          // Try both with and without user-content- prefix
          let element = document.getElementById(hash);
          if (!element) {
            element = document.getElementById(`user-content-${hash}`);
          }
          
          if (element) {
            // Scroll to the element
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      }
    };
    
    // Handle anchor link clicks within the component
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' && target.getAttribute('href')?.startsWith('#')) {
        e.preventDefault();
        
        const hash = target.getAttribute('href')?.substring(1);
        if (hash) {
          // Try both with and without user-content- prefix
          let element = document.getElementById(hash);
          if (!element) {
            element = document.getElementById(`user-content-${hash}`);
          }
          
          if (element) {
            // Scroll to the element
            element.scrollIntoView({ behavior: 'smooth' });
            // Update the URL without causing a page reload
            window.history.pushState(null, '', `#${hash}`);
          }
        }
      }
    };
    
    // Run the initial anchor handler
    handleInitialAnchor();
    
    // Add click event listener for anchor links
    document.addEventListener('click', handleAnchorClick);
    
    // Clean up
    return () => {
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  const section = post.slug.split('/')[0];
  const slugSegments = post.slug.split('/');
  
  // Handle both coverMedia and coverImage
  const coverMedia = post.metadata.coverMedia;
  const coverImage = post.metadata.coverImage;
  
  const mediaContext = {
    section,
    slug: post.slug,
  };

  // Resolve image URL first
  const imageUrl = coverImage 
    ? (typeof coverImage === 'object' ? coverImage.url : coverImage)
    : post.metadata.image;

  const resolvedImageUrl = MediaResolver.resolveUrl(
    imageUrl,
    mediaContext,
    DEFAULT_IMAGES.post
  );

  // Then handle media if it exists
  const processMediaItem = (mediaItem: CoverMedia): MediaProps | null => {
    const mediaUrl = mediaItem?.url || null;
    const resolvedMediaUrl = mediaUrl ? MediaResolver.resolveUrl(
      mediaUrl,
      mediaContext
    ) : null;

    if (!resolvedMediaUrl) return null;

    return {
      url: resolvedMediaUrl,
      alt: mediaItem.alt || post.metadata.title,
      type: (mediaItem.type || MediaResolver.getMediaType(resolvedMediaUrl)) as MediaType,
      caption: mediaItem.caption,
      posterImage: resolvedImageUrl,
      options: {
        priority: true,
        autoplay: true,
        muted: true,
        loop: true,
        controls: true
      }
    };
  };

  // Create props for both image and media
  const imageProps: MediaProps = {
    url: resolvedImageUrl,
    alt: typeof coverImage === 'object' ? coverImage.alt : post.metadata.title,
    type: 'image' as MediaType,
    caption: typeof coverImage === 'object' ? coverImage.caption : undefined,
    options: {
      priority: true,
      quality: 95
    }
  };

  const mediaProps = coverMedia 
    ? Array.isArray(coverMedia)
      ? coverMedia.map(processMediaItem).filter((props): props is MediaProps => Boolean(props?.url))
      : processMediaItem(coverMedia)
    : null;

  const renderAsChat = post.metadata.render_as === 'chat';
  
  // Check if TOC should be hidden
  const shouldShowToc = !post.metadata.hide?.includes('toc');

  return (
    <div className="post-container w-full max-w-none">
      {/* Navigation Component for TOC */}
      {shouldShowToc && (
        <div 
          ref={tocRef}
          className={`${styles.floatingNav} transition-opacity duration-300`}
        >
          <Navigation
            type="toc"
            isOpen={tocOpen}
            onToggle={() => setTocOpen(!tocOpen)}
            headerVisible={headerVisible}
            footerRef={footerRef}
            alwaysVisible={false}
          >
            <div className="flex flex-col h-full">
              <div className={styles['nav-panel-header']}>
                <span className="font-semibold text-gray-900 dark:text-gray-100">Contents</span>
              </div>
              <div className={styles['nav-panel-content']}>
                <TableOfContents 
                  content={post.html} 
                  onLinkClick={handleTocLinkClick}
                />
              </div>
            </div>
          </Navigation>
        </div>
      )}

      <article className="w-full max-w-none bg-white dark:bg-gray-900 rounded-lg overflow-hidden shadow-sm">
        <div className="post-header p-2 sm:p-4 md:p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-gray-900 dark:text-gray-50 leading-tight">
            {post.metadata.title}
          </h1>
          
          {post.metadata.subheader && (
            <h2 className="text-lg sm:text-xl md:text-2xl font-medium mb-6 text-gray-700 dark:text-gray-300 italic leading-relaxed">
              {post.metadata.subheader}
            </h2>
          )}
          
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
        </div>

        {/* Media container */}
        <div className="mb-6 px-2 sm:px-4 md:px-6 relative">
          {Array.isArray(mediaProps) ? (
            <div className="space-y-4">
              {mediaProps.map((props, index) => (
                <Media key={`media-${index}`} {...props} />
              ))}
            </div>
          ) : (
            mediaProps && mediaProps.url ? (
              <Media {...mediaProps} />
            ) : (
              <Media {...imageProps} />
            )
          )}
        </div>

        {/* Content */}
        <div className="post-content px-2 sm:px-4 md:px-6 pb-6">
          <div className="prose prose-base sm:prose-lg max-w-none dark:prose-invert prose-headings:text-gray-900 dark:prose-headings:text-white prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-a:text-primary-600 dark:prose-a:text-primary-400">
            {renderAsChat ? (
              <DynamicChatRenderer 
                chatSegments={post.chatSegmentsHtml || []}
                config={post.metadata.storyConfig}
              />
            ) : (
              <SafeHTML html={post.html} />
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
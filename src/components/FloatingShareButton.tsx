'use client';

import { useEffect, useState, useRef } from 'react';
import SocialShare from './SocialShare';
import { throttle } from '@/utils/debounce';

interface FloatingShareButtonProps {
  title: string;
  description: string;
  tags?: string[];
  shareBlurbs?: {
    twitter?: string;
    facebook?: string;
    linkedin?: string;
    medium?: string;
    substack?: string;
  };
}

function FloatingShareButton({
  title,
  description,
  tags,
  shareBlurbs,
}: FloatingShareButtonProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [scrollingDown, setScrollingDown] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleScroll = throttle(() => {
      const currentScrollY = window.scrollY;
      
      // Determine scroll direction
      const isScrollingDown = currentScrollY > lastScrollY;
      setScrollingDown(isScrollingDown);
      
      // Show button when:
      // - At the top of page (< 100px)
      // - OR scrolling up (regardless of position)
      const shouldBeVisible = currentScrollY < 100 || !isScrollingDown;
      
      // Only update state if it would change to avoid unnecessary renders
      if (isVisible !== shouldBeVisible) {
        setIsVisible(shouldBeVisible);
      }
      
      // Always update last scroll position
      setLastScrollY(currentScrollY);
    }, 200);
    
    // Add event listener with passive option for better performance
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Clean up
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [lastScrollY, isVisible]);
  
  return (
    <div
      ref={buttonRef}
      className={`fixed bottom-10 right-10 transition-all duration-300 ease-in-out z-50
        ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}
      aria-hidden={!isVisible}
    >
      <SocialShare
        title={title}
        description={description}
        tags={tags}
        shareBlurbs={shareBlurbs}
        isAlwaysVisible
        isCircular={false} // Using dropdown style for page-level button
      />
    </div>
  );
}

export default FloatingShareButton; 
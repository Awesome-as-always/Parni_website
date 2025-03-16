'use client';

import React, { useState, useEffect } from 'react';
import { Menu, Share } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';

interface MobileBottomNavProps {
  onMenuClick: () => void;
  onShareClick: () => void;
  isHeaderVisible: boolean;
}

const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ 
  onMenuClick, 
  onShareClick,
  isHeaderVisible: propIsHeaderVisible 
}) => {
  const [isFixed, setIsFixed] = useState(true);
  const [isHeaderVisible, setIsHeaderVisible] = useState(propIsHeaderVisible);
  const pathname = usePathname();
  const { theme } = useTheme();
  
  // Debug log
  console.log('MobileBottomNav rendering', { pathname, isHeaderVisible, isFixed, theme });

  // Determine if we're on a blog post page
  const isBlogPost = pathname?.includes('/blog/') && pathname?.split('/').length > 2;

  // Listen for header visibility changes
  useEffect(() => {
    const handleHeaderVisibilityChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      setIsHeaderVisible(customEvent.detail.isHeaderVisible);
    };
    
    window.addEventListener('header-visibility-change', handleHeaderVisibilityChange);
    console.log('Added header-visibility-change event listener');
    
    return () => {
      window.removeEventListener('header-visibility-change', handleHeaderVisibilityChange);
      console.log('Removed header-visibility-change event listener');
    };
  }, []);

  // Update from props as well
  useEffect(() => {
    setIsHeaderVisible(propIsHeaderVisible);
    console.log('Updated isHeaderVisible from props', propIsHeaderVisible);
  }, [propIsHeaderVisible]);

  // Handle scroll behavior
  useEffect(() => {
    if (isBlogPost) {
      setIsFixed(!isHeaderVisible);
    } else {
      setIsFixed(true);
    }
    console.log('Updated isFixed', { isBlogPost, isHeaderVisible, isFixed: !isHeaderVisible });
  }, [isHeaderVisible, isBlogPost]);

  // Add padding to the bottom of the page to prevent content from being hidden behind the nav
  useEffect(() => {
    // Only add padding on mobile devices
    const addPadding = () => {
      if (window.innerWidth < 768) {
        document.body.style.paddingBottom = '80px';
        console.log('Added padding to body');
      } else {
        document.body.style.paddingBottom = '0';
        console.log('Removed padding from body');
      }
    };
    
    // Initial call
    addPadding();
    
    // Add event listener for resize
    window.addEventListener('resize', addPadding);
    
    // Cleanup
    return () => {
      document.body.style.paddingBottom = '0';
      window.removeEventListener('resize', addPadding);
      console.log('Removed padding from body and resize listener');
    };
  }, []);

  return (
    <div className="md:hidden fixed bottom-6 left-0 right-0 px-6 z-[9999] flex justify-between items-center transition-opacity duration-300 ease-in-out" style={{ opacity: isHeaderVisible ? 1 : 0 }}>
      {/* Menu button - left side */}
      <button 
        onClick={onMenuClick}
        className="p-3 rounded-full bg-white/90 dark:bg-gray-800/90 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 shadow-md transition-all duration-300"
        aria-label="Toggle chapter index"
      >
        <Menu size={22} />
      </button>
      
      {/* Share button - right side */}
      <button 
        onClick={onShareClick}
        className="p-3 rounded-full bg-white/90 dark:bg-gray-800/90 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 shadow-md transition-all duration-300"
        aria-label="Share this post"
      >
        <Share size={22} />
      </button>
    </div>
  );
};

export default MobileBottomNav; 
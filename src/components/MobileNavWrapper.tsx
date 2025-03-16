'use client';

import React, { useState, useEffect } from 'react';
import MobileBottomNav from './MobileBottomNav';
import { usePathname } from 'next/navigation';
import { throttle } from '@/utils/debounce';

interface MobileNavWrapperProps {
  children: React.ReactNode;
}

const MobileNavWrapper: React.FC<MobileNavWrapperProps> = ({ children }) => {
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const pathname = usePathname();
  
  // Only show mobile nav on blog post pages
  const isBlogPost = pathname?.includes('/blog/') && pathname?.split('/').length > 2;
  
  // Debug log
  console.log('MobileNavWrapper rendering', { pathname, isBlogPost });
  
  // Handle scroll behavior
  useEffect(() => {
    const handleScroll = throttle(() => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY < 10) {
        // Always show at the top of the page
        setIsHeaderVisible(true);
      } else if (currentScrollY > lastScrollY + 20) {
        // Scrolling down - hide faster
        setIsHeaderVisible(false);
      } else if (currentScrollY < lastScrollY - 5) {
        // Scrolling up - show quicker
        setIsHeaderVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    }, 100); // Throttle to 100ms
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    console.log('Added scroll event listener in MobileNavWrapper');
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      console.log('Removed scroll event listener in MobileNavWrapper');
    };
  }, []); // Empty dependency array to prevent infinite loop

  const handleMenuClick = () => {
    // Dispatch a custom event that BlogNav can listen for
    const event = new CustomEvent('toggle-chapter-index');
    window.dispatchEvent(event);
    console.log('Dispatched toggle-chapter-index event');
  };

  const handleShareClick = () => {
    // Dispatch a custom event to toggle the SocialShare component
    const event = new CustomEvent('toggle-social-share');
    window.dispatchEvent(event);
    console.log('Dispatched toggle-social-share event');
  };

  return (
    <>
      {children}
      
      {isBlogPost && (
        <MobileBottomNav 
          onMenuClick={handleMenuClick}
          onShareClick={handleShareClick}
          isHeaderVisible={isHeaderVisible}
        />
      )}
    </>
  );
};

export default MobileNavWrapper; 
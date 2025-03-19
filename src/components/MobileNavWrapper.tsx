'use client';

import React, { useState, useEffect } from 'react';
import MobileBottomNav from './MobileBottomNav';
import { usePathname } from 'next/navigation';
import { throttle } from '@/utils/debounce';
import { clientLogger } from '@/lib/clientLogger';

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
  clientLogger.debug(`MobileNavWrapper rendering: ${pathname}, isBlogPost: ${isBlogPost}`);
  
  // Handle scroll behavior
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // If scrolling down more than 10px, hide header
      if (currentScrollY > lastScrollY + 10) {
        setIsHeaderVisible(false);
      } 
      // If scrolling up more than 10px, show header
      else if (lastScrollY > currentScrollY + 10) {
        setIsHeaderVisible(true);
      }
      
      // Update last scroll position using state updater
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    clientLogger.debug('Added scroll event listener in MobileNavWrapper');
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clientLogger.debug('Removed scroll event listener in MobileNavWrapper');
    };
  }, []); // Empty dependency array is fine since we use state updater

  const handleMenuClick = () => {
    // Dispatch a custom event that BlogNav can listen for
    const event = new CustomEvent('toggle-chapter-index');
    window.dispatchEvent(event);
    clientLogger.debug('Dispatched toggle-chapter-index event');
  };

  const handleShareClick = () => {
    // Dispatch a custom event to toggle the SocialShare component
    const event = new CustomEvent('toggle-social-share');
    window.dispatchEvent(event);
    clientLogger.debug('Dispatched toggle-social-share event');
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
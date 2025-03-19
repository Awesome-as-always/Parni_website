'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  const throttledScrollRef = useRef<((...args: any[]) => void) | null>(null);
  
  // Only show mobile nav on blog post pages
  const isBlogPost = pathname?.includes('/blog/') && pathname?.split('/').length > 2;
  
  // Debug log
  clientLogger.debug(`MobileNavWrapper rendering: ${pathname}, isBlogPost: ${isBlogPost}`);
  
  // Handle scroll behavior with proper throttling
  useEffect(() => {
    // Create the throttled scroll handler only once
    if (!throttledScrollRef.current) {
      throttledScrollRef.current = throttle((currentScrollY: number) => {
        setLastScrollY(prevScrollY => {
          // If scrolling down more than 10px, hide header
          if (currentScrollY > prevScrollY + 10) {
            setIsHeaderVisible(false);
          } 
          // If scrolling up more than 10px, show header
          else if (prevScrollY > currentScrollY + 10) {
            setIsHeaderVisible(true);
          }
          return currentScrollY;
        });
      }, 200);
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (throttledScrollRef.current) {
        throttledScrollRef.current(currentScrollY);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    clientLogger.debug('Added scroll event listener in MobileNavWrapper');
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clientLogger.debug('Removed scroll event listener in MobileNavWrapper');
    };
  }, [pathname]); // Re-setup when pathname changes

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
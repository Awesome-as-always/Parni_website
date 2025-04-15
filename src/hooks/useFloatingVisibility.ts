import { useState, useEffect, useRef, RefObject } from 'react';
import { scrollThrottle } from '@/utils/debounce';

type VisibilityBehavior = 'fade' | 'slide';

interface UseFloatingVisibilityOptions {
  mobileTimeout?: number;
  scrollThreshold?: number;
  bottomOffset?: number;
  footerBuffer?: number;
  behavior?: VisibilityBehavior;
  footerRef?: RefObject<HTMLElement>;
}

export function useFloatingVisibility({
  mobileTimeout = 3000,
  scrollThreshold = 100,
  bottomOffset = 10,
  footerBuffer = 50,
  behavior = 'fade',
  footerRef,
}: UseFloatingVisibilityOptions = {}) {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const scrollDirectionRef = useRef<'up' | 'down'>('up');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleScroll = scrollThrottle(() => {
      const currentScroll = window.scrollY;
      const scrollingDown = currentScroll > lastScrollY.current;
      const isAtTop = currentScroll < scrollThreshold;
      const isAtBottom = Math.ceil(window.innerHeight + currentScroll) >= (document.documentElement.scrollHeight - bottomOffset);
      
      // Check footer overlap
      let isOverlappingFooter = false;
      if (footerRef?.current) {
        const footerRect = footerRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const controlsHeight = 64; // Height of controls (4rem)
        const footerTop = footerRect.top;
        const controlsBottom = viewportHeight - controlsHeight;
        isOverlappingFooter = footerTop <= (controlsBottom + footerBuffer);
      }

      // Update scroll direction
      if (scrollingDown !== (scrollDirectionRef.current === 'down')) {
        scrollDirectionRef.current = scrollingDown ? 'down' : 'up';
      }

      // Determine visibility
      const shouldBeVisible = 
        isAtTop || 
        isAtBottom || 
        !scrollingDown || 
        isOverlappingFooter;

      // Only update if visibility actually changes
      setIsVisible(shouldBeVisible);
      
      // Update last scroll position
      lastScrollY.current = currentScroll;

      // Handle mobile timeout
      if (window.matchMedia('(max-width: 768px)').matches && mobileTimeout > 0) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        if (shouldBeVisible) {
          timeoutRef.current = setTimeout(() => {
            setIsVisible(false);
          }, mobileTimeout);
        }
      }
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    // Initial check
    handleScroll();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [mobileTimeout, scrollThreshold, bottomOffset, footerBuffer, footerRef]);

  return {
    isVisible,
    setIsVisible,
    behavior,
  };
} 
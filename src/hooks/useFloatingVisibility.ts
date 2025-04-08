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

interface ScrollContainer {
  element: Window | HTMLElement;
  getScrollTop: () => number;
  getScrollHeight: () => number;
  getClientHeight: () => number;
}

export function useFloatingVisibility({
  mobileTimeout = 3000,
  scrollThreshold = 100,
  bottomOffset = 10,
  footerBuffer = 50, // Buffer space before footer
  behavior = 'fade',
  footerRef,
}: UseFloatingVisibilityOptions = {}) {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Find the scrollable container
    const getScrollContainer = (): ScrollContainer => {
      const mainContent = document.querySelector('main');
      if (mainContent && mainContent.scrollHeight > mainContent.clientHeight) {
        return {
          element: mainContent,
          getScrollTop: () => mainContent.scrollTop,
          getScrollHeight: () => mainContent.scrollHeight,
          getClientHeight: () => mainContent.clientHeight,
        };
      }
      if (document.body.scrollHeight > window.innerHeight) {
        return {
          element: document.body,
          getScrollTop: () => document.body.scrollTop || window.scrollY,
          getScrollHeight: () => document.body.scrollHeight,
          getClientHeight: () => window.innerHeight,
        };
      }
      return {
        element: window,
        getScrollTop: () => window.scrollY,
        getScrollHeight: () => document.documentElement.scrollHeight,
        getClientHeight: () => window.innerHeight,
      };
    };

    const container = getScrollContainer();
    lastScrollY.current = container.getScrollTop();

    const checkFooterOverlap = () => {
      if (!footerRef?.current) return false;
      
      const footerRect = footerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const controlsHeight = 64; // Height of controls (4rem)
      
      // Check if footer is within viewport plus buffer
      const footerTop = footerRect.top;
      const controlsBottom = viewportHeight - controlsHeight;
      
      return footerTop <= (controlsBottom + footerBuffer);
    };

    const handleScroll = scrollThrottle(() => {
      const currentScroll = container.getScrollTop();
      const containerHeight = container.getClientHeight();
      const scrollHeight = container.getScrollHeight();
      
      const isScrollingDown = currentScroll > lastScrollY.current;
      const isAtBottom = Math.ceil(containerHeight + currentScroll) >= (scrollHeight - bottomOffset);
      const isAtTop = currentScroll < scrollThreshold;
      const isOverlappingFooter = checkFooterOverlap();
      
      // For short pages where content fits in viewport
      const isShortPage = scrollHeight <= containerHeight + 100; // Adding small buffer
      
      // Show header if:
      // 1. It's a short page, OR
      // 2. We're at the top/bottom, OR
      // 3. We're scrolling up AND not overlapping footer
      const shouldBeVisible = isShortPage || isAtTop || isAtBottom || 
        (!isScrollingDown && !isOverlappingFooter);
      
      setIsVisible(shouldBeVisible);
      lastScrollY.current = currentScroll;

      // Auto-hide on mobile after timeout, but only if mobileTimeout > 0
      if (window.matchMedia('(max-width: 768px)').matches && mobileTimeout > 0) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          setIsVisible(false);
        }, mobileTimeout);
      }
    });

    const element = container.element;
    if (element === window) {
      window.addEventListener('scroll', handleScroll, { passive: true });
      // Also listen for resize to handle footer overlap on window resize
      window.addEventListener('resize', handleScroll, { passive: true });
    } else {
      element.addEventListener('scroll', handleScroll, { passive: true });
    }

    // Initial check
    handleScroll();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (element === window) {
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleScroll);
      } else {
        element.removeEventListener('scroll', handleScroll);
      }
    };
  }, [mobileTimeout, scrollThreshold, bottomOffset, footerBuffer, footerRef]);

  return {
    isVisible,
    setIsVisible,
    behavior,
  };
} 
import { useState, useEffect, useRef } from 'react';
import { throttle } from '@/utils/throttle';

type VisibilityBehavior = 'fade' | 'slide';

interface UseFloatingVisibilityOptions {
  mobileTimeout?: number;
  scrollThreshold?: number;
  bottomOffset?: number;
  footerBuffer?: number;
  behavior?: VisibilityBehavior;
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
  bottomOffset = 50,
  footerBuffer = 150, // Buffer space before footer
  behavior = 'fade',
}: UseFloatingVisibilityOptions = {}) {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Cache footer reference
    footerRef.current = document.querySelector('footer');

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
      if (!footerRef.current) return false;
      
      const footerRect = footerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const controlsHeight = 64; // Height of controls (4rem)
      
      // Check if footer is within viewport plus buffer
      const footerTop = footerRect.top;
      const controlsBottom = viewportHeight - controlsHeight;
      
      return footerTop <= (controlsBottom + footerBuffer);
    };

    const handleScroll = () => {
      const currentScroll = container.getScrollTop();
      const containerHeight = container.getClientHeight();
      const scrollHeight = container.getScrollHeight();
      
      const isScrollingDown = currentScroll > lastScrollY.current;
      const isAtBottom = Math.ceil(containerHeight + currentScroll) >= (scrollHeight - bottomOffset);
      const isAtTop = currentScroll < scrollThreshold;
      const isOverlappingFooter = checkFooterOverlap();

      const shouldBeVisible = (isAtTop || isAtBottom || !isScrollingDown) && !isOverlappingFooter;
      
      setIsVisible(shouldBeVisible);
      lastScrollY.current = currentScroll;

      // Auto-hide on mobile after timeout, but only if mobileTimeout > 0
      if (window.matchMedia('(max-width: 768px)').matches && mobileTimeout > 0) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          setIsVisible(false);
        }, mobileTimeout);
      }
    };

    const throttledScroll = throttle(handleScroll, 100);

    const element = container.element;
    if (element === window) {
      window.addEventListener('scroll', throttledScroll, { passive: true });
      // Also listen for resize to handle footer overlap on window resize
      window.addEventListener('resize', throttledScroll, { passive: true });
    } else {
      element.addEventListener('scroll', throttledScroll, { passive: true });
    }

    // Initial check
    handleScroll();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (element === window) {
        window.removeEventListener('scroll', throttledScroll);
        window.removeEventListener('resize', throttledScroll);
      } else {
        element.removeEventListener('scroll', throttledScroll);
      }
    };
  }, [mobileTimeout, scrollThreshold, bottomOffset, footerBuffer]);

  return {
    isVisible,
    setIsVisible,
    behavior,
  };
} 
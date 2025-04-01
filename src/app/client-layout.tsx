'use client'

import React, { useEffect, Suspense } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Providers } from './providers'
import MobileNavWrapper from '@/components/MobileNavWrapper'
import '@fontsource/inter'
import { initCardEffects } from './card-effects'
import { scrollThrottle } from '@/utils/debounce'

// Wrapper component that uses the hooks inside Suspense
function ClientLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // Initialize card effects when the component mounts
  useEffect(() => {
    initCardEffects();
  }, []);
  
  // Track route changes, including pathname or search params changes
  useEffect(() => {
    // When route changes, allow scroll restoration to happen once, then disable it until next route change
    let isFirstScroll = true;
    let lastScrollY = window.scrollY;
    
    // Handle scroll operations that might trigger replaceState
    const handleScroll = scrollThrottle(() => {
      // Only allow scroll-based history updates on significant scroll changes
      const currentScrollY = window.scrollY;
      const scrollDelta = Math.abs(currentScrollY - lastScrollY);
      
      // Only update history state on first scroll or significant changes
      if (isFirstScroll || scrollDelta > 100) {
        isFirstScroll = false;
        lastScrollY = currentScrollY;
        // Let the browser handle scroll restoration naturally
        document.documentElement.style.scrollBehavior = 'auto';
      }
    });
    
    // Add passive scroll listener for better performance
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Reset scroll state on route change
    isFirstScroll = true;
    document.documentElement.style.scrollBehavior = 'smooth';
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [pathname, searchParams]); // Re-run when route changes
  
  return (
    <Providers>
      <MobileNavWrapper>
        {children}
      </MobileNavWrapper>
    </Providers>
  );
}

// Implements a proper scroll management solution
export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ClientLayoutContent>
        {children}
      </ClientLayoutContent>
    </Suspense>
  );
} 
'use client'

import React, { useEffect, Suspense } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Providers } from './providers'
import MobileNavWrapper from '@/components/MobileNavWrapper'
import '@fontsource/inter'
import { initCardEffects } from './card-effects'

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
    
    // Handle scroll operations that might trigger replaceState
    const handleScroll = () => {
      // Only allow the first scroll after navigation to trigger history updates
      if (!isFirstScroll) {
        // This will run after the first scroll event following a navigation
        document.documentElement.style.scrollBehavior = 'auto';
      } else {
        isFirstScroll = false;
      }
    };
    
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
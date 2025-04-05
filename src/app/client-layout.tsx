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
    // Set smooth scrolling behavior on route changes
    document.documentElement.style.scrollBehavior = 'smooth';
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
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
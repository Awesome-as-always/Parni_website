'use client';

import React, { useEffect, useRef, useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';

interface PageLayoutProps {
  children: React.ReactNode;
  sections: Array<{
    id: string;
    title: string;
  }>;
}

const PageLayout: React.FC<PageLayoutProps> = ({ children, sections }) => {
  const footerRef = useRef<HTMLElement>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const { isVisible, behavior } = useFloatingVisibility({
    scrollThreshold: 100,
    mobileTimeout: 0,
    behavior: 'slide',
    footerRef
  });

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const headerClass = hasMounted && !isVisible ? 'slide-up' : '';

  // Force removing any default margins on html/body and ensure proper mobile viewport
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.margin = '0';
      document.documentElement.style.padding = '0';
      document.documentElement.style.overflowX = 'hidden';
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      document.body.style.overflowX = 'hidden';

      // Set CSS custom property for dynamic viewport height
      const setVH = () => {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
      };

      setVH();
      window.addEventListener('resize', setVH);
      window.addEventListener('orientationchange', setVH);

      return () => {
        window.removeEventListener('resize', setVH);
        window.removeEventListener('orientationchange', setVH);
      };
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 w-full max-w-full overflow-x-hidden">
      <div className={`header-wrapper sticky top-0 z-40 w-full ${headerClass}`}>
        <Header sections={sections} />
      </div>
      <main className="flex-grow w-full max-w-full flex flex-col overflow-x-hidden">
        <div className="w-full max-w-full">
          {children}
        </div>
      </main>
      <Footer ref={footerRef} />
    </div>
  );
};

export default PageLayout; 
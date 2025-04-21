'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';
import Header from './Header';
import Footer from './Footer';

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

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 w-full max-w-full overflow-x-hidden">
      <div className={`header-wrapper sticky top-0 z-40 w-full ${headerClass}`}>
        <Header sections={sections} />
      </div>
      <main className="flex-grow w-full flex flex-col items-center">
        {children}
      </main>
      <Footer ref={footerRef} />
    </div>
  );
};

export default PageLayout; 
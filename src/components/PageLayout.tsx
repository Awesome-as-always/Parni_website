'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';
import Header from './Header';
import Breadcrumb from './Breadcrumb';
import Footer from './Footer';
import { usePathname } from 'next/navigation';

interface PageLayoutProps {
  children: React.ReactNode;
  sections: Array<{
    id: string;
    title: string;
  }>;
}

const PageLayout: React.FC<PageLayoutProps> = ({ children, sections }) => {
  const pathname = usePathname();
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

  const breadcrumbPath = pathname?.split('/').slice(2).filter(Boolean) || [];

  const headerClass = hasMounted && !isVisible ? 'slide-up' : '';

  return (
    <div className="min-h-screen flex flex-col">
      <div className={`header-and-breadcrumbs ${headerClass}`}>
        <Header sections={sections} />
        <Breadcrumb path={breadcrumbPath} />
      </div>
      <main className="flex-grow">
        {children}
      </main>
      <Footer ref={footerRef} />
    </div>
  );
};

export default PageLayout; 
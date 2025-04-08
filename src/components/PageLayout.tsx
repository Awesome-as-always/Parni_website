'use client';

import React from 'react';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';
import Header from './Header';
import Breadcrumb from './Breadcrumb';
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
  const { isVisible, behavior } = useFloatingVisibility({
    scrollThreshold: 100,
    mobileTimeout: 0,
    behavior: 'slide'
  });

  // Get breadcrumb path from pathname
  const breadcrumbPath = pathname?.split('/').slice(2).filter(Boolean) || [];

  return (
    <>
      <div className={`header-and-breadcrumbs ${!isVisible ? 'slide-up' : ''}`}>
        <Header sections={sections} />
        <Breadcrumb path={breadcrumbPath} />
      </div>
      <main className="flex-grow">
        {children}
      </main>
    </>
  );
};

export default PageLayout; 
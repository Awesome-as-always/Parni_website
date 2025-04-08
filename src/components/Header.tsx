'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BlogContext } from '@/app/providers';
import SearchBar from './SearchBar';
import ThemeToggle from './ThemeToggle';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';

interface HeaderProps {
  sections: Array<{
    id: string;
    title: string;
  }>;
}

const Header: React.FC<HeaderProps> = ({ sections }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { posts } = React.useContext(BlogContext);
  const pathname = usePathname();
  const { isVisible } = useFloatingVisibility({
    scrollThreshold: 100,
    mobileTimeout: 0,
    behavior: 'slide'
  });

  // Get current section from pathname
  const currentSection = pathname?.split('/')[1];

  // Handle body scroll lock
  React.useEffect(() => {
    if (isOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [isOpen]);

  // Close menu when route changes
  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <div className={`header-and-breadcrumbs ${!isVisible ? 'slide-up' : ''}`}>
      <header>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo/Home link */}
            <div className="flex items-center">
              <Link href="/" className="site-title">
                Blog
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
              >
                <span className="sr-only">Open menu</span>
                {isOpen ? (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>

            {/* Desktop menu */}
            <nav className="hidden md:flex items-center space-x-6">
              {sections.map((section) => {
                const isActive = section.id === currentSection;
                return (
                  <Link
                    key={section.id}
                    href={`/${section.id}`}
                    className={`text-base font-medium transition-colors ${
                      isActive 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : 'text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {section.title}
                  </Link>
                );
              })}
            </nav>
            
            {/* Search and Theme Toggle */}
            <div className="hidden md:flex items-center space-x-4">
              <SearchBar posts={posts || []} />
              <ThemeToggle />
            </div>
          </div>
        </nav>

        {/* Mobile menu */}
        <div className={`mobile-menu ${isOpen ? 'active' : ''}`}>
          <div className="px-4 pt-4">
            <SearchBar posts={posts || []} />
          </div>
          <nav className="grid gap-y-4">
            {sections.map((section) => {
              const isActive = section.id === currentSection;
              return (
                <Link
                  key={section.id}
                  href={`/${section.id}`}
                  className={`text-base font-medium transition-colors ${
                    isActive 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-gray-900 dark:text-white hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {section.title}
                </Link>
              );
            })}
          </nav>
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile menu overlay */}
        <div className={`mobile-menu-overlay ${isOpen ? 'active' : ''}`} onClick={() => setIsOpen(false)} />
      </header>
    </div>
  );
};

export default Header; 
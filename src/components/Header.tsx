'use client';

import Link from 'next/link';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import React from 'react';
import SearchBar from './SearchBar';
import { BlogContext } from '@/app/providers';
import { usePathname } from 'next/navigation';

interface Section {
  id: string;
  title: string;
}

interface HeaderProps {
  sections: Section[];
}

const Header: React.FC<HeaderProps> = ({ sections }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { posts } = React.useContext(BlogContext);
  const pathname = usePathname();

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
    <>
      <header className="fixed w-full top-0 z-[9999] bg-white/90 dark:bg-gray-900/90 shadow-sm backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex justify-start lg:w-0 lg:flex-1">
              <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white hover:text-gray-600 dark:hover:text-gray-300">
                Ian Derrington
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="-mr-2 -my-2 md:hidden">
              <button
                type="button"
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
              >
                <span className="sr-only">{isOpen ? 'Close menu' : 'Open menu'}</span>
                {/* Menu icon */}
                <svg
                  className={`${isOpen ? 'hidden' : 'block'} h-6 w-6`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                {/* Close icon */}
                <svg
                  className={`${isOpen ? 'block' : 'hidden'} h-6 w-6`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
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
            <div className="hidden md:flex items-center space-x-4 ml-auto">
              <SearchBar posts={posts || []} className="flex-grow" />
              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* Mobile menu overlay */}
        <div 
          className={`mobile-menu-overlay ${isOpen ? 'active' : ''}`}
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />

        {/* Mobile menu */}
        <div className={`mobile-menu ${isOpen ? 'active' : ''}`}>
          <div className="px-4 py-6 space-y-6">
            <div className="mb-6">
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
        </div>
      </header>
    </>
  );
};

export default Header; 
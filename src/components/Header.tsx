'use client';

import Link from 'next/link';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import React from 'react';
import SearchBar from './SearchBar';
import { BlogContext } from '@/app/providers';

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

  // Add body scroll lock when menu is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <header className="fixed w-full top-0 z-[9999] bg-white/90 dark:bg-gray-900/90 shadow-sm backdrop-blur-sm">
      {/* Backdrop overlay for mobile menu */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[-1]" 
          onClick={() => setIsOpen(false)}
        />
      )}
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
            >
              <span className="sr-only">Open menu</span>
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
            {sections.map((section) => (
              <Link
                key={section.id}
                href={`/${section.id}`}
                className="text-base font-medium text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                {section.title}
              </Link>
            ))}
          </nav>
          
          {/* Search and Theme Toggle */}
          <div className="hidden md:flex items-center space-x-4 ml-auto">
            <SearchBar posts={posts || []} className="flex-grow" />
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile menu */}
        <div 
          className={`${
            isOpen ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
          } absolute left-0 right-0 top-16 bg-white dark:bg-gray-900 transition-all duration-300 ease-in-out transform md:hidden shadow-lg`}
        >
          <nav className="max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="flex flex-col space-y-4 p-4">
              <div className="pb-2">
                <SearchBar posts={posts || []} />
              </div>
              {sections.map((section) => (
                <Link
                  key={section.id}
                  href={`/${section.id}`}
                  className="text-base font-medium text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  onClick={() => setIsOpen(false)}
                >
                  {section.title}
                </Link>
              ))}
              <div className="pt-4">
                <ThemeToggle />
              </div>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header; 
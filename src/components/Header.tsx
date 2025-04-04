'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import ThemeToggle from './ThemeToggle';
import React from 'react';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';
import { throttle } from 'lodash';

interface Section {
  id: string;
  title: string;
}

interface HeaderProps {
  sections: Section[];
}

const Header: React.FC<HeaderProps> = ({ sections }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isVisible, behavior } = useFloatingVisibility({ 
    scrollThreshold: 100,
    mobileTimeout: 0,
    behavior: 'slide',
    footerBuffer: 0 // Don't hide for footer since header should always be accessible
  });

  return (
    <header className={`
      bg-white/90 dark:bg-gray-900/90 shadow-sm backdrop-blur-sm
      transition-transform duration-300 ease-in-out fixed w-full top-0 z-[100]
      ${behavior === 'slide' ? (isVisible ? 'translate-y-0' : '-translate-y-full') : 
        (isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none')}
    `}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4 md:justify-start md:space-x-10">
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
          <div className="hidden md:flex items-center space-x-8">
            <nav className="flex space-x-6">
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
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile menu */}
        <div className={`${isOpen ? 'block' : 'hidden'} md:hidden`}>
          <nav className="md:hidden mt-4 pb-4">
            <div className="flex flex-col space-y-4">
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
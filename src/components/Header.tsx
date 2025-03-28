'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import ThemeToggle from './ThemeToggle';

interface Section {
  id: string;
  name: string;
  order?: number;
}

interface HeaderProps {
  sections: {
    id: string;
    name: string;
    order?: number;
  }[];
  orderedSectionIds?: string[];
  siteTitle: string;
}

export default function Header({ sections, orderedSectionIds, siteTitle }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [orderedSections, setOrderedSections] = useState(sections);
  
  // Order sections based on orderedSectionIds if provided
  useEffect(() => {
    console.log('Header sections:', sections);
    console.log('Ordered section IDs:', orderedSectionIds);
    
    if (orderedSectionIds && orderedSectionIds.length > 0) {
      const initialSections: Section[] = sections;
      const sectionMap = new Map(initialSections.map(section => [section.id, section]));
      const ordered = [];
      
      // First add sections in the specified order
      for (const id of orderedSectionIds) {
        const section = sectionMap.get(id);
        if (section) {
          ordered.push(section);
          sectionMap.delete(id);
        }
      }
      
      // Add remaining sections from the map
      ordered.push(...Array.from(sectionMap.values()));
      
      console.log('Final ordered sections:', ordered);
      setOrderedSections(ordered);
    } else {
      // If no order specified, sort by order property if available, otherwise keep original order
      const sorted = [...sections].sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order;
        }
        if (a.order !== undefined) {
          return -1;
        }
        if (b.order !== undefined) {
          return 1;
        }
        return 0;
      });
      
      console.log('Sorted sections:', sorted);
      setOrderedSections(sorted);
    }
  }, [sections, orderedSectionIds]);
  
  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-800 shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              {siteTitle}
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <nav className="flex space-x-6">
              {orderedSections.map(section => (
                <Link
                  key={section.id}
                  href={`/${section.id.replace(/\.md$/, '')}`}
                  className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {section.name.replace(/\.md$/, '')}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
          </div>
          
          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-4">
            <ThemeToggle />
            <button
              className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden mt-4 pb-4">
            <div className="flex flex-col space-y-4">
              {orderedSections.map(section => (
                <Link
                  key={section.id}
                  href={`/${section.id.replace(/\.md$/, '')}`}
                  className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {section.name.replace(/\.md$/, '')}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </nav>
    </header>
  );
} 
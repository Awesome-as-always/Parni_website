'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Post } from '@/lib/content';
import Link from 'next/link';
import { getBlogUrl } from '@/lib/urlUtils';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  posts: Post[];
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ posts, className }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Handle keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        if (window.innerWidth >= 768) {
          setIsExpanded(true);
          inputRef.current?.focus();
        } else {
          setIsMobileSearchOpen(true);
        }
      }
      if (e.key === 'Escape') {
        if (window.innerWidth >= 768) {
          setIsExpanded(false);
          setLocalSearchTerm('');
        } else {
          setIsMobileSearchOpen(false);
          setLocalSearchTerm('');
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle clicks outside search to collapse it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
        if (window.innerWidth < 768) {
          setIsMobileSearchOpen(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus input when mobile search opens
  useEffect(() => {
    if (isMobileSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isMobileSearchOpen]);

  // Search results with a limit
  const searchResults = React.useMemo(() => {
    if (!localSearchTerm.trim()) return [];
    const query = localSearchTerm.toLowerCase();
    return posts
      .filter(post => {
        const titleMatch = post.metadata.title.toLowerCase().includes(query);
        const excerptMatch = post.excerpt?.toLowerCase().includes(query);
        const contentMatch = post.content?.toLowerCase().includes(query);
        const tagsMatch = post.metadata.tags?.some(tag => tag.toLowerCase().includes(query));
        
        return titleMatch || excerptMatch || contentMatch || tagsMatch;
      })
      .slice(0, 8); // Increased limit to 8 results
  }, [posts, localSearchTerm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localSearchTerm.trim()) return;
    
    // Redirect to blog page with search query
    router.push(`/blog?q=${encodeURIComponent(localSearchTerm.trim())}`);
    setIsExpanded(false);
    setLocalSearchTerm('');
  };

  // Initialize local search term from URL on mount
  useEffect(() => {
    const query = searchParams?.get('q');
    if (query) {
      setLocalSearchTerm(query);
      setIsExpanded(true);
    }
  }, [searchParams]);

  // Mobile search button
  const mobileSearchButton = (
    <button
      onClick={() => setIsMobileSearchOpen(true)}
      className="md:hidden p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
      aria-label="Search"
    >
      <Search className="h-5 w-5 text-gray-600 dark:text-gray-300" />
    </button>
  );

  // Mobile search overlay
  if (isMobileSearchOpen) {
    return (
      <div className="fixed inset-0 bg-gray-900/90 z-50 p-4 flex flex-col" ref={searchRef}>
        <div className="flex items-center mb-4">
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              value={localSearchTerm}
              onChange={(e) => setLocalSearchTerm(e.target.value)}
              placeholder="Search..."
              className="w-full px-4 py-3 pl-10 rounded-lg
                bg-gray-800
                border border-gray-700
                text-white
                placeholder-gray-400
                focus:outline-none focus:ring-2 focus:ring-blue-500
                transition-all duration-200"
            />
            <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <kbd className="absolute right-3 top-3 px-2 py-1 text-xs font-mono bg-gray-700 text-gray-300 rounded">
              esc to close
            </kbd>
          </div>
          <button
            onClick={() => {
              setIsMobileSearchOpen(false);
              setLocalSearchTerm('');
            }}
            className="ml-2 p-3 text-gray-300"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile search results */}
        <div className="flex-1 overflow-y-auto bg-gray-800 rounded-lg">
          {searchResults.length > 0 ? (
            <div>
              {searchResults.map(post => (
                <Link
                  key={post.slug}
                  href={getBlogUrl(post)}
                  className="block px-4 py-3 hover:bg-blue-500/10 
                    border-b border-gray-700/50 last:border-0
                    text-gray-100 hover:text-blue-300"
                  onClick={() => {
                    setIsMobileSearchOpen(false);
                    setLocalSearchTerm('');
                  }}
                >
                  <h4 className="font-medium">{post.metadata.title}</h4>
                  {post.excerpt && (
                    <p className="text-sm text-gray-400 line-clamp-2 mt-1">
                      {post.excerpt.replace(/<[^>]*>/g, '')}
                    </p>
                  )}
                </Link>
              ))}
              <Link
                href={`/blog?q=${encodeURIComponent(localSearchTerm)}`}
                className="block px-4 py-3 text-sm text-blue-300 
                  hover:bg-blue-500/10 font-medium text-center"
                onClick={() => setIsMobileSearchOpen(false)}
              >
                See all results →
              </Link>
            </div>
          ) : (
            localSearchTerm ? (
              <div className="px-4 py-8 text-gray-400 text-center">
                No results found
              </div>
            ) : (
              <div className="px-4 py-8 text-gray-400 text-center">
                Type to search...
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  // Desktop search
  return (
    <div className={`relative group ${className}`} ref={searchRef}>
      <div className={`flex items-center transition-all duration-200 ease-in-out ${isExpanded ? 'w-96' : 'w-10'}`}>
        <form onSubmit={handleSubmit} className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={localSearchTerm}
            onChange={(e) => setLocalSearchTerm(e.target.value)}
            placeholder="Search..."
            className={`w-full h-10 pl-10 pr-4 rounded-full
              bg-gray-100 dark:bg-gray-800
              border border-gray-200 dark:border-gray-700
              text-gray-900 dark:text-gray-100
              placeholder-gray-500 dark:placeholder-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500
              transition-all duration-200
              ${isExpanded ? 'opacity-100' : 'opacity-0 cursor-pointer'}`}
          />
          <Search
            className={`absolute left-3 top-2.5 h-5 w-5
              text-gray-500 dark:text-gray-400
              transition-opacity duration-200
              ${isExpanded ? 'opacity-100' : 'opacity-0'}`}
          />
        </form>
        {!isExpanded && (
          <button
            onClick={() => setIsExpanded(true)}
            className="absolute inset-0 flex items-center justify-center"
            aria-label="Search"
          >
            <Search className="h-5 w-5 text-gray-600 dark:text-gray-300" />
          </button>
        )}
      </div>

      {/* Desktop search results dropdown */}
      {isExpanded && searchResults.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
          {searchResults.map(post => (
            <Link
              key={post.slug}
              href={getBlogUrl(post)}
              className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 border-b border-gray-200 dark:border-gray-700 last:border-0"
              onClick={() => {
                setIsExpanded(false);
                setLocalSearchTerm('');
              }}
            >
              <h4 className="font-medium text-gray-900 dark:text-gray-100">{post.metadata.title}</h4>
              {post.excerpt && (
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
                  {post.excerpt.replace(/<[^>]*>/g, '')}
                </p>
              )}
            </Link>
          ))}
          <Link
            href={`/blog?q=${encodeURIComponent(localSearchTerm)}`}
            className="block px-4 py-3 text-sm text-blue-500 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium text-center"
            onClick={() => setIsExpanded(false)}
          >
            See all results →
          </Link>
        </div>
      )}
    </div>
  );
};

export default SearchBar; 
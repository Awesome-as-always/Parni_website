import React from 'react';
import { Post } from '@/lib/content';
import Link from 'next/link';
import { getBlogUrl } from '@/lib/urlUtils';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  posts: Post[];
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ posts, className }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isMobileSearchOpen, setIsMobileSearchOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Handle keyboard shortcut
  React.useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Only trigger if not in an input/textarea
      if (
        event.key === '/' && 
        !['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement).tagName)
      ) {
        event.preventDefault();
        if (window.innerWidth >= 768) {
          setIsExpanded(true);
          inputRef.current?.focus();
        } else {
          setIsMobileSearchOpen(true);
        }
      }
      // Close on escape
      if (event.key === 'Escape') {
        if (window.innerWidth >= 768) {
          setIsExpanded(false);
          setSearchTerm('');
        } else {
          setIsMobileSearchOpen(false);
          setSearchTerm('');
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Handle clicks outside search to collapse it
  React.useEffect(() => {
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
  React.useEffect(() => {
    if (isMobileSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isMobileSearchOpen]);

  // Search results with a limit
  const searchResults = React.useMemo(() => {
    if (!searchTerm.trim()) return [];
    const query = searchTerm.toLowerCase();
    return posts
      .filter(post => 
        post.metadata.title.toLowerCase().includes(query) ||
        post.excerpt?.toLowerCase().includes(query)
      )
      .slice(0, 5); // Limit to 5 results
  }, [posts, searchTerm]);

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
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
              setSearchTerm('');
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
                  href={`/${post.sectionId}/${post.slug}`}
                  className="block px-4 py-3 hover:bg-blue-500/10 
                    border-b border-gray-700/50 last:border-0
                    text-gray-100 hover:text-blue-300"
                  onClick={() => {
                    setIsMobileSearchOpen(false);
                    setSearchTerm('');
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
                href={`/blog/search?q=${encodeURIComponent(searchTerm)}`}
                className="block px-4 py-3 text-sm text-blue-300 
                  hover:bg-blue-500/10 font-medium text-center"
                onClick={() => setIsMobileSearchOpen(false)}
              >
                See all results →
              </Link>
            </div>
          ) : (
            searchTerm ? (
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
    <div className={`relative group ${className}`}>
      <div className={`flex items-center transition-all duration-200 ease-in-out ${isExpanded ? 'w-64' : 'w-10'}`}>
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setIsExpanded(true)}
          placeholder="Search..."
          className={`w-full pl-10 pr-4 py-2 text-sm rounded-full border transition-all duration-200 ease-in-out
            ${isExpanded ? 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600' : 'bg-transparent border-transparent'}
            focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-gray-200`}
        />
        <button
          onClick={() => {
            if (!isExpanded) {
              setIsExpanded(true);
              inputRef.current?.focus();
            } else if (searchTerm) {
              window.location.href = `/search?q=${encodeURIComponent(searchTerm)}`;
            }
          }}
          className="absolute left-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      </div>

      {isExpanded && searchResults.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-96 overflow-y-auto">
          {searchResults.slice(0, 5).map((post) => (
            <Link
              key={post.slug}
              href={`/${post.slug}`}
              className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={() => {
                setSearchTerm('');
                setIsExpanded(false);
              }}
            >
              <div className="font-medium">{post.metadata.title}</div>
              {post.metadata.description && (
                <div className="text-sm text-gray-500 dark:text-gray-400">{post.metadata.description}</div>
              )}
            </Link>
          ))}
          {searchResults.length > 5 && (
            <Link
              href={`/search?q=${encodeURIComponent(searchTerm)}`}
              className="block px-4 py-2 text-sm text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700 text-center"
              onClick={() => {
                setSearchTerm('');
                setIsExpanded(false);
              }}
            >
              View all {searchResults.length} results
            </Link>
          )}
        </div>
      )}

      {isExpanded && (
        <div className="absolute right-3 top-2.5 text-xs text-gray-400">
          Press &apos;/&apos; to search
        </div>
      )}
    </div>
  );
};

export default SearchBar; 
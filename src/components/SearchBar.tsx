import React from 'react';
import { BlogPostProps } from '@/lib/getBlogPosts';
import Link from 'next/link';
import { getBlogUrl } from '@/lib/urlUtils';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  posts: BlogPostProps[];
}

const SearchBar: React.FC<SearchBarProps> = ({ posts }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isMobileSearchOpen, setIsMobileSearchOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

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
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return posts
      .filter(post => 
        post.title.toLowerCase().includes(query) ||
        post.excerpt?.toLowerCase().includes(query)
      )
      .slice(0, 5); // Limit to 5 results
  }, [posts, searchQuery]);

  // Mobile search button
  const mobileSearchButton = (
    <button
      onClick={() => setIsMobileSearchOpen(true)}
      className="md:hidden p-2 rounded-full bg-gray-100 dark:bg-gray-800"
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
          </div>
          <button
            onClick={() => {
              setIsMobileSearchOpen(false);
              setSearchQuery('');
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
                    setSearchQuery('');
                  }}
                >
                  <h4 className="font-medium">{post.title}</h4>
                  {post.excerpt && (
                    <p className="text-sm text-gray-400 line-clamp-2 mt-1">
                      {post.excerpt.replace(/<[^>]*>/g, '')}
                    </p>
                  )}
                </Link>
              ))}
              <Link
                href={`/blog/search?q=${encodeURIComponent(searchQuery)}`}
                className="block px-4 py-3 text-sm text-blue-300 
                  hover:bg-blue-500/10 font-medium text-center"
                onClick={() => setIsMobileSearchOpen(false)}
              >
                See all results →
              </Link>
            </div>
          ) : (
            searchQuery ? (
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
    <div className="relative" ref={searchRef}>
      {/* Mobile search button */}
      <div className="md:hidden">
        {mobileSearchButton}
      </div>

      {/* Desktop search input */}
      <div className="hidden md:flex items-center">
        <div className={`
          relative transition-all duration-200
          ${isExpanded ? 'w-64' : 'w-40'}
        `}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="Search..."
            className="w-full px-4 py-2 pl-10 rounded-lg
              bg-gray-50 dark:bg-gray-800/50
              border border-gray-200 dark:border-gray-700
              text-gray-900 dark:text-gray-100
              placeholder-gray-500 dark:placeholder-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500
              transition-all duration-200"
          />
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
      </div>

      {/* Desktop dropdown results */}
      {isExpanded && searchQuery && (
        <div className="absolute top-full right-0 mt-2 w-96
          bg-white dark:bg-gray-800 
          shadow-lg dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]
          border border-gray-200 dark:border-gray-700
          rounded-lg overflow-hidden
          z-50"
        >
          {searchResults.length > 0 ? (
            <>
              {searchResults.map(post => (
                <Link
                  key={post.slug}
                  href={getBlogUrl(post)}
                  className="block px-4 py-3 hover:bg-blue-500/10 
                    border-b border-gray-700/50 last:border-0
                    text-gray-100 hover:text-blue-300"
                  onClick={() => {
                    setIsExpanded(false);
                    setSearchQuery('');
                  }}
                >
                  <h4 className="font-medium">{post.title}</h4>
                  {post.excerpt && (
                    <p className="text-sm text-gray-400 line-clamp-1 mt-1">
                      {post.excerpt.replace(/<[^>]*>/g, '')}
                    </p>
                  )}
                </Link>
              ))}
              <Link
                href={`/blog/search?q=${encodeURIComponent(searchQuery)}`}
                className="block px-4 py-2 text-sm text-blue-300 
                  hover:bg-blue-500/10 font-medium text-center"
                onClick={() => setIsExpanded(false)}
              >
                See all results →
              </Link>
            </>
          ) : (
            <div className="px-4 py-3 text-gray-400 text-center">
              No results found
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar; 
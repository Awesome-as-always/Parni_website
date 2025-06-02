import React from 'react';
import { Post } from '@/lib/content';
import Link from 'next/link';
import { getBlogUrl } from '@/lib/urlUtils';
import { Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SearchBarProps {
  posts: Post[];
  className?: string;
  isMobile?: boolean;
  onClose?: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ posts, className, isMobile = false, onClose }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const searchRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Handle keyboard shortcuts
  React.useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (
        event.key === '/' && 
        !['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement).tagName)
      ) {
        event.preventDefault();
        if (window.innerWidth >= 768) {
          setIsExpanded(true);
          inputRef.current?.focus();
        }
      }
      if (event.key === 'Escape') {
        if (window.innerWidth >= 768) {
          setIsExpanded(false);
          setSearchTerm('');
        }
        if (onClose) onClose();
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [onClose]);

  // Handle clicks outside search to collapse it
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus input when component is mounted in mobile mode
  React.useEffect(() => {
    if (isMobile && inputRef.current) {
      // Small delay to ensure the modal is fully rendered
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isMobile]);

  // Handle Enter key press to navigate to search page
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      e.preventDefault();
      router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
      setIsExpanded(false);
      if (onClose) onClose();
    }
  };

  // Search results with a limit
  const searchResults = React.useMemo(() => {
    if (!searchTerm.trim() || !Array.isArray(posts)) return [];
    
    console.log(`SearchBar: Searching through ${posts.length} posts for: "${searchTerm}"`);
    
    const query = searchTerm.toLowerCase().trim();
    
    return posts
      .filter(post => {
        if (!post || !post.metadata) return false;
        
        const title = (post.metadata.title || '').toLowerCase();
        const description = (post.metadata.description || '').toLowerCase();
        const content = (post.content || '').toLowerCase();
        const excerpt = (post.excerpt || '').toLowerCase();
        const tags = Array.isArray(post.metadata.tags) 
          ? post.metadata.tags.map(tag => (tag || '').toLowerCase()).join(' ')
          : '';
          
        return (
          title.includes(query) ||
          description.includes(query) ||
          content.includes(query) ||
          excerpt.includes(query) ||
          tags.includes(query)
        );
      })
      .slice(0, 5);
  }, [posts, searchTerm]);

  // Handle search form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
      setIsExpanded(false);
      if (onClose) onClose();
    }
  };

  // Handle result click
  const handleResultClick = () => {
    setSearchTerm('');
    setIsExpanded(false);
    if (onClose) onClose();
  };

  // Mobile search interface
  if (isMobile) {
    return (
      <div className="w-full h-full flex flex-col" ref={searchRef}>
        <form onSubmit={handleSubmit} className="mb-4">
          <div className="flex items-center mb-4">
            <div className="relative flex-1">
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search posts..."
                className="w-full px-4 py-3 pl-10 rounded-lg
                  bg-gray-800
                  border border-gray-700
                  text-white
                  placeholder-gray-400
                  focus:outline-none focus:ring-2 focus:ring-blue-500
                  transition-all duration-200"
                autoFocus
              />
              <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                }}
                className="absolute right-3 top-2.5 p-1 text-gray-400 hover:text-white rounded-full transition-colors"
                aria-label="Clear search"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="ml-3 p-3 text-gray-300 hover:text-white transition-colors"
              aria-label="Close search"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </form>

        {/* Mobile search results */}
        <div className="flex-1 overflow-y-auto">
          {searchResults.length > 0 ? (
            <div className="bg-gray-800 rounded-lg overflow-hidden">
              {searchResults.map((post) => (
                <Link
                  key={post.slug}
                  href={getBlogUrl(post)}
                  className="block px-4 py-3 text-sm border-b border-gray-700 last:border-b-0 hover:bg-gray-700/50 transition-colors"
                  onClick={handleResultClick}
                >
                  <div className="font-medium text-gray-200">{post.metadata.title}</div>
                  {post.excerpt && (
                    <div className="text-sm text-gray-400 mt-1 line-clamp-2">
                      {post.excerpt.replace(/<[^>]*>/g, '')}
                    </div>
                  )}
                </Link>
              ))}
              {searchTerm && (
                <Link
                  href={`/search?q=${encodeURIComponent(searchTerm)}`}
                  className="block px-4 py-3 text-sm text-blue-300 hover:bg-gray-700/50 font-medium text-center border-t border-gray-700 transition-colors"
                  onClick={handleResultClick}
                >
                  View all results →
                </Link>
              )}
            </div>
          ) : (
            <div className="px-4 py-8 text-gray-400 text-center">
              {searchTerm ? (
                <div>
                  <div className="text-lg mb-2">No results found</div>
                  <div className="text-sm">Try different keywords</div>
                </div>
              ) : (
                <div>
                  <div className="text-lg mb-2">Search Posts</div>
                  <div className="text-sm">Type to start searching...</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop search
  return (
    <div className={`relative group ${className}`} ref={searchRef}>
      <form onSubmit={handleSubmit}>
        <div className={`flex items-center transition-all duration-200 ease-in-out ${isExpanded ? 'w-96' : 'w-10'}`}>
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsExpanded(true)}
            placeholder="Search posts..."
            className={`w-full pl-10 pr-4 py-2 text-sm rounded-full border transition-all duration-200 ease-in-out
              ${isExpanded ? 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600' : 'bg-transparent border-transparent'}
              focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-gray-200`}
          />
          <button
            type="submit"
            onClick={() => {
              if (!isExpanded) {
                setIsExpanded(true);
                inputRef.current?.focus();
              } else if (searchTerm.trim()) {
                router.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
                setIsExpanded(false);
              }
            }}
            className="absolute left-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </form>

      {isExpanded && searchResults.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-[calc(100vh-200px)] overflow-y-auto">
          {searchResults.map((post) => (
            <Link
              key={post.slug}
              href={getBlogUrl(post)}
              className="block px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0 transition-colors"
              onClick={handleResultClick}
            >
              <div className="font-medium text-gray-900 dark:text-gray-100">{post.metadata.title}</div>
              {post.excerpt && (
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                  {post.excerpt.replace(/<[^>]*>/g, '')}
                </div>
              )}
            </Link>
          ))}
          <Link
            href={`/search?q=${encodeURIComponent(searchTerm)}`}
            className="block px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 text-center transition-colors"
            onClick={handleResultClick}
          >
            View all results →
          </Link>
        </div>
      )}
    </div>
  );
}

export default SearchBar; 
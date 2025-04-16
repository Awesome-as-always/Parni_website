'use client';

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { BlogContext } from '@/app/providers';
import Link from 'next/link';
import { Post } from '@/lib/content';
import { Suspense } from 'react';
import { getBlogUrl } from '@/lib/urlUtils';

const formatDate = (date: string | Date): string => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

function SearchContent() {
  const { posts } = React.useContext(BlogContext);
  const params = useSearchParams();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState(params?.get('q') || '');
  const [searchResults, setSearchResults] = React.useState<Post[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  const performSearch = React.useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    try {
      // First try the API
      const response = await fetch(`/api/blog/posts?search=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      if (data.posts && data.posts.length > 0) {
        setSearchResults(data.posts);
      } else {
        // If API returns no results, search in context posts as fallback
        const results = posts.filter(post => {
          const searchableContent = [
            post.metadata.title,
            post.metadata.description,
            post.content,
            post.excerpt,
            ...(post.metadata.tags || []),
            post.slug.replace(/-/g, ' ')
          ].map(item => (item || '').toLowerCase());

          const queryTerms = query.toLowerCase().split(/\s+/);
          return queryTerms.every(term => 
            searchableContent.some(content => content.includes(term))
          );
        });
        setSearchResults(results);
      }
    } catch (error) {
      console.error('Error performing search:', error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [posts]);

  React.useEffect(() => {
    const query = params?.get('q') || '';
    setSearchQuery(query);
    if (posts.length > 0) {
      performSearch(query);
    }
  }, [params, performSearch, posts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Search</h1>
      
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search posts..."
            className="flex-1 p-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
          />
          <button 
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {posts.length === 0 ? (
        <div className="text-center py-8">Loading posts...</div>
      ) : isLoading ? (
        <div className="text-center py-8">Searching...</div>
      ) : searchResults.length > 0 ? (
        <div className="grid gap-6">
          {searchResults.map((post) => (
            <article key={post.slug} className="border rounded-lg p-6 dark:border-gray-700">
              <Link href={getBlogUrl(post)} className="block hover:opacity-80">
                <h2 className="text-xl font-semibold mb-2">{post.metadata.title}</h2>
                {post.metadata.description && (
                  <p className="text-gray-600 dark:text-gray-400 mb-2">{post.metadata.description}</p>
                )}
                <div className="text-sm text-gray-500">
                  {post.metadata.date && (
                    <time dateTime={new Date(post.metadata.date).toISOString()}>
                      {formatDate(post.metadata.date)}
                    </time>
                  )}
                  {post.metadata.tags && post.metadata.tags.length > 0 && (
                    <div className="mt-2 flex gap-2">
                      {post.metadata.tags.map(tag => (
                        <span key={tag} className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : searchQuery ? (
        <div className="text-center py-8">No results found</div>
      ) : null}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-8">Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
} 
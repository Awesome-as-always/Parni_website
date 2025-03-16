'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import BlogList from '@/components/BlogList';
import { clientLogger } from '@/utils/clientLogger';
import ErrorBoundary from '@/components/ErrorBoundary';

export default function BlogPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [posts, setPosts] = useState([]);
  const [rootIndex, setRootIndex] = useState(null);

  useEffect(() => {
    async function fetchPosts() {
      try {
        setIsLoading(true);
        const response = await fetch('/api/posts');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch posts: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        clientLogger.debug('Fetched posts:', data);
        
        setPosts(data.posts || []);
        setRootIndex(data.rootIndex || null);
        setError(null);
      } catch (err) {
        clientLogger.error('Error fetching posts:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchPosts();
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Blog</h1>
        <p className="mb-4">Loading blog posts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Blog</h1>
        <p className="mb-4 text-red-500">Error loading blog posts: {error}</p>
        
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Sample Blog Posts</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <Link href="/blog/fiction/super-control" className="text-blue-600 hover:underline">
                Super Control
              </Link>
            </li>
            <li>
              <Link href="/blog/markets/wisdom-economy" className="text-blue-600 hover:underline">
                Wisdom Economy
              </Link>
            </li>
            <li>
              <Link href="/blog/musings/value" className="text-blue-600 hover:underline">
                Value
              </Link>
            </li>
          </ul>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Blog</h1>
        <p className="mb-4">No blog posts found.</p>
      </div>
    );
  }

  return (
    <ErrorBoundary fallback={<div className="p-4 text-red-500">Error loading blog content</div>}>
      <BlogList posts={posts} rootIndex={rootIndex} />
    </ErrorBoundary>
  );
} 
'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Post } from '@/lib/content';
import { TagInfo } from '@/lib/content/tags';
import BlogGrid from './BlogGrid';
import blogConfig from '@/lib/content/blog-config';

interface BlogGridClientProps {
  initialPosts: Post[];
  tags: TagInfo[];
  hasMoreInitial: boolean;
}

export default function BlogGridClient({
  initialPosts,
  tags,
  hasMoreInitial
}: BlogGridClientProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(hasMoreInitial);
  const [initialFilteredPosts, setInitialFilteredPosts] = useState<Post[]>(initialPosts);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Set mounted flag on initial render to prevent useEffect from running during SSR
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleTagSelected = useCallback((tag: string) => {
    if (tag === 'clear-all') {
      setSelectedTags([]);
      setPage(1);
      setHasMore(hasMoreInitial);
      setInitialFilteredPosts(initialPosts);
      return;
    }
    
    setSelectedTags(prev => {
      const isTagSelected = prev.includes(tag);
      return isTagSelected 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag];
    });
    setPage(1);
  }, [hasMoreInitial, initialPosts]);

  const loadMorePosts = useCallback(async () => {
    try {
      if (isLoading) return [];
      
      setIsLoading(true);
      const nextPage = page + 1;
      const queryParams = new URLSearchParams({
        page: nextPage.toString(),
        limit: blogConfig.postsPerPage.toString()
      });
      
      if (selectedTags.length > 0) {
        selectedTags.forEach(tag => {
          queryParams.append('tags', tag);
        });
      }
      
      const response = await fetch(`/api/blog/posts?${queryParams.toString()}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      setPage(nextPage);
      setHasMore(data.pagination.hasMore);
      setIsLoading(false);
      
      return data.posts as Post[];
    } catch (error) {
      console.error('Error loading more posts:', error);
      setIsLoading(false);
      return [];
    }
  }, [page, selectedTags, isLoading]);

  // This effect fetches filtered posts when tags change
  useEffect(() => {
    // Skip if not mounted yet (prevent SSR issues)
    if (!isMounted) return;
    
    // Skip unnecessary fetches for empty tag selections
    if (selectedTags.length === 0) {
      setInitialFilteredPosts(initialPosts);
      setHasMore(hasMoreInitial);
      return;
    }
    
    // Use a timeout to debounce the fetch
    const timer = setTimeout(async () => {
      try {
        setIsLoading(true);
        const queryParams = new URLSearchParams({
          page: '1',
          limit: blogConfig.postsPerPage.toString(),
        });
        
        selectedTags.forEach(tag => {
          queryParams.append('tags', tag);
        });
        
        const response = await fetch(`/api/blog/posts?${queryParams.toString()}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        setInitialFilteredPosts(data.posts);
        setHasMore(data.pagination.hasMore);
      } catch (error) {
        console.error('Error fetching posts for tags:', error);
        // On error, just keep showing what we had
      } finally {
        setIsLoading(false);
      }
    }, 300); // 300ms debounce
    
    return () => clearTimeout(timer);
  }, [selectedTags, initialPosts, hasMoreInitial, isMounted]);

  return (
    <BlogGrid
      initialPosts={initialFilteredPosts}
      tags={tags}
      onTagSelected={handleTagSelected}
      selectedTags={selectedTags}
      hasMore={hasMore}
      loadMorePosts={loadMorePosts}
    />
  );
} 
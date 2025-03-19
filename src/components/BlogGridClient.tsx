'use client';

import React, { useState, useCallback } from 'react';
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

  const handleTagSelected = useCallback((tag: string) => {
    if (tag === 'clear-all') {
      setSelectedTags([]);
      setPage(1);
      setHasMore(true);
      return;
    }
    
    setSelectedTags(prev => {
      const isTagSelected = prev.includes(tag);
      const newTags = isTagSelected 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag];
      
      return newTags;
    });
    setPage(1);
    setHasMore(true);
  }, []);

  const loadMorePosts = useCallback(async () => {
    try {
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
      
      return data.posts as Post[];
    } catch (error) {
      console.error('Error loading more posts:', error);
      return [];
    }
  }, [page, selectedTags]);

  React.useEffect(() => {
    if (selectedTags.length === 0) {
      setInitialFilteredPosts(initialPosts);
      setHasMore(hasMoreInitial);
      return;
    }
    
    const fetchPostsForTags = async () => {
      try {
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
        return {
          posts: data.posts as Post[],
          hasMore: data.pagination.hasMore
        };
      } catch (error) {
        console.error('Error fetching posts for tags:', error);
        return { posts: [], hasMore: false };
      }
    };
    
    fetchPostsForTags().then(({ posts, hasMore }) => {
      setInitialFilteredPosts(posts);
      setHasMore(hasMore);
    });
  }, [selectedTags, initialPosts, hasMoreInitial]);

  const [initialFilteredPosts, setInitialFilteredPosts] = useState<Post[]>(initialPosts);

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
'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Post } from '@/lib/content';
import PostCard from '@/components/PostCard';
import { TagInfo } from '@/lib/content/tags';
import blogConfig from '@/lib/content/blog-config';
import { DEFAULT_IMAGES } from '@/lib/constants';

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

interface BlogGridProps {
  initialPosts: Post[];
  tags?: TagInfo[];
  onTagSelected?: (tag: string) => void;
  selectedTags?: string[];
  hasMore?: boolean;
  loadMorePosts?: () => Promise<Post[]>;
}

export default function BlogGrid({
  initialPosts,
  tags,
  onTagSelected,
  selectedTags = [],
  hasMore = false,
  loadMorePosts
}: BlogGridProps) {
  const searchParams = useSearchParams()!;
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState<'date' | 'title'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const observerTarget = useRef(null);
  const [noMorePosts, setNoMorePosts] = useState(!hasMore);
  const [showAllTags, setShowAllTags] = useState(false);
  const [tagsExpanded, setTagsExpanded] = useState(false);

  // The number of tags to show when collapsed
  const VISIBLE_TAGS_COUNT = 10;

  // Update search term when URL changes
  useEffect(() => {
    // Reset loading state when search term changes
    setLoading(false);
    setNoMorePosts(false);
  }, [searchParams]);

  // Memoize filtered and sorted posts
  const filteredAndSortedPosts = useMemo(() => {
    let result = [...posts];

    // Filter by search term
    const searchQuery = searchParams.get('q');
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(post => {
        const titleMatch = (post.metadata.title || '').toLowerCase().includes(query);
        const excerptMatch = (post.excerpt || '').toLowerCase().includes(query);
        const contentMatch = (post.content || '').toLowerCase().includes(query);
        const tagsMatch = post.metadata.tags?.some(tag => tag.toLowerCase().includes(query));
        
        return titleMatch || excerptMatch || contentMatch || tagsMatch;
      });
    }

    // Filter by selected tags if any
    if (selectedTags.length > 0) {
      result = result.filter(post => 
        selectedTags.every(tag => post.metadata.tags?.includes(tag))
      );
    }

    // Sort posts
    result.sort((a, b) => {
      if (sortField === 'date') {
        return sortDirection === 'asc'
          ? new Date(a.metadata.date || '').getTime() - new Date(b.metadata.date || '').getTime()
          : new Date(b.metadata.date || '').getTime() - new Date(a.metadata.date || '').getTime();
      } else {
        return sortDirection === 'asc'
          ? a.metadata.title?.toLowerCase()?.localeCompare(b.metadata.title?.toLowerCase() || '')
          : (b.metadata.title?.toLowerCase() || '').localeCompare(a.metadata.title?.toLowerCase() || '');
      }
    });

    return result;
  }, [posts, searchParams, sortField, sortDirection, selectedTags]);

  // Ensure tags are unique by slug to avoid duplicate key errors
  const uniqueTags = React.useMemo(() => {
    if (!tags) return [];
    
    // Create a map to deduplicate by slug
    const tagMap = new Map<string, TagInfo>();
    tags.forEach(tag => {
      if (!tagMap.has(tag.slug)) {
        tagMap.set(tag.slug, tag);
      } else {
        // If we find a duplicate slug, append a unique identifier
        const existingTag = tagMap.get(tag.slug)!;
        // Keep the one with higher count or the first one if counts are equal
        if (tag.count > existingTag.count) {
          tagMap.set(tag.slug, tag);
        }
      }
    });
    
    return Array.from(tagMap.values());
  }, [tags]);

  // Get visible tags based on expanded state
  const visibleTags = React.useMemo(() => {
    if (tagsExpanded || uniqueTags.length <= VISIBLE_TAGS_COUNT) {
      return uniqueTags;
    }
    return uniqueTags.slice(0, VISIBLE_TAGS_COUNT);
  }, [uniqueTags, tagsExpanded]);

  // Handle infinite scroll with Intersection Observer
  useEffect(() => {
    if (!hasMore || !loadMorePosts || loading || noMorePosts) return;
    
    const observer = new IntersectionObserver(
      async (entries) => {
        if (entries[0].isIntersecting && !loading) {
          setLoading(true);
          try {
            const newPosts = await loadMorePosts();
            if (!newPosts || newPosts.length === 0) {
              setNoMorePosts(true);
            } else {
              setPosts(prevPosts => [...prevPosts, ...newPosts]);
            }
          } catch (error) {
            console.error('Error loading more posts:', error);
            setNoMorePosts(true); // Prevent further attempts on error
          } finally {
            setLoading(false);
          }
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );
    
    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }
    
    return () => {
      if (currentTarget) {
        observer.disconnect();
      }
    };
  }, [hasMore, loadMorePosts, loading, noMorePosts]);

  const handleTagClick = useCallback((tagSlug: string) => {
    if (onTagSelected) {
      onTagSelected(tagSlug);
    }
  }, [onTagSelected]);

  const handleSortChange = useCallback((field: 'date' | 'title') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection(field === 'date' ? 'desc' : 'asc');
    }
  }, [sortField]);

  const toggleTagsExpanded = useCallback(() => {
    setTagsExpanded(prev => !prev);
  }, []);

  return (
    <div className="w-full">
      {/* Controls: sort */}
      <div className="mb-6 flex flex-col md:flex-row justify-between gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => handleSortChange('date')}
            className={`px-3 py-1 text-sm rounded-lg ${
              sortField === 'date'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
            }`}
          >
            Date {sortField === 'date' && (sortDirection === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => handleSortChange('title')}
            className={`px-3 py-1 text-sm rounded-lg ${
              sortField === 'title'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
            }`}
          >
            Title {sortField === 'title' && (sortDirection === 'asc' ? '↑' : '↓')}
          </button>
        </div>
      </div>

      {/* Tags with expand/collapse functionality */}
      {blogConfig.enableTags && uniqueTags.length > 0 && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-semibold">Tags</h3>
            <div className="flex items-center gap-2">
              {selectedTags.length > 0 && (
                <button 
                  onClick={() => onTagSelected && onTagSelected('clear-all')}
                  className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                >
                  Clear Filters ({selectedTags.length})
                </button>
              )}
              {uniqueTags.length > VISIBLE_TAGS_COUNT && (
                <button 
                  onClick={toggleTagsExpanded}
                  className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {tagsExpanded ? 'Show Less' : `Show All (${uniqueTags.length})`}
                </button>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {visibleTags.map(tag => (
              <button
                key={`tag-${tag.slug}`} 
                onClick={() => handleTagClick(tag.slug)}
                className={`px-3 py-1 text-sm rounded-full transition-colors flex items-center gap-1
                  ${selectedTags.includes(tag.slug)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
                aria-pressed={selectedTags.includes(tag.slug)}
              >
                {selectedTags.includes(tag.slug) && (
                  <span className="text-xs">✓</span>
                )}
                <span>{tag.name} ({tag.count})</span>
              </button>
            ))}
            
            {!tagsExpanded && uniqueTags.length > VISIBLE_TAGS_COUNT && (
              <button
                onClick={toggleTagsExpanded}
                className="px-3 py-1 text-sm rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
              >
                +{uniqueTags.length - VISIBLE_TAGS_COUNT} more
              </button>
            )}
          </div>
        </div>
      )}

      {/* Posts grid */}
      {filteredAndSortedPosts.length > 0 ? (
        <div className="grid justify-items-stretch gap-8 md:gap-10">
          {filteredAndSortedPosts.map((post, index) => {
            const imagePath = (() => {
              // Get the section from the post's slug
              const section = post.slug.split('/')[0];
              
              // Get the image path - check coverImage first, then fall back to image
              const coverImage = typeof post.metadata.coverImage === 'string' 
                ? { url: post.metadata.coverImage } 
                : (post.metadata.coverImage as CoverImage | undefined);
                
              let imagePath = coverImage?.url || post.metadata.image || DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
              
              // Ensure image path is absolute
              if (imagePath.startsWith('http')) {
                return imagePath;
              }
              
              // Handle relative paths starting with ./
              if (imagePath.startsWith('./')) {
                const slugParts = post.slug.split('/');
                const parentDir = slugParts.slice(0, -1).join('/');
                return `/${parentDir}/${imagePath.slice(2)}`;
              }
              
              // Otherwise ensure it starts with / for public directory
              return imagePath.startsWith('/') ? imagePath : `/${section}/${imagePath}`;
            })();

            return (
              <div key={post.slug}>
                <PostCard
                  post={post}
                  section="blog"
                  showDate={true}
                  imagePath={imagePath}
                  priority={index === 0}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          {searchParams?.get('q') ? 'No posts found matching your search.' : 'No posts found.'}
        </div>
      )}

      {/* Loading indicator and observer target */}
      {hasMore && !noMorePosts && (
        <div ref={observerTarget} className="w-full py-8 text-center">
          {loading ? (
            <div className="flex justify-center items-center space-x-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></div>
            </div>
          ) : (
            <span className="text-gray-500 dark:text-gray-400">Scroll for more</span>
          )}
        </div>
      )}
    </div>
  );
} 
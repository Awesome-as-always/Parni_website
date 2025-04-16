'use client';

import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Post } from '@/lib/content';
import PostCard from '@/components/PostCard';
import { TagInfo } from '@/lib/content/tags';
import blogConfig from '@/lib/content/blog-config';
import { DEFAULT_IMAGES } from '@/lib/constants';
import Link from 'next/link';
import Image from 'next/image';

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

// Add date formatting function
const formatDate = (date: string | Date): string => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const BlogGrid = memo(function BlogGrid({
  initialPosts,
  tags,
  onTagSelected,
  selectedTags = [],
  hasMore = false,
  loadMorePosts
}: BlogGridProps) {
  const searchParams = useSearchParams();
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState<'date' | 'title'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const observerTarget = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [noMorePosts, setNoMorePosts] = useState(!hasMore);
  const [showAllTags, setShowAllTags] = useState(false);
  const [tagsExpanded, setTagsExpanded] = useState(false);
  const [displayedPosts, setDisplayedPosts] = useState<Post[]>([]);
  const loadMoreTriggerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver>();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // The number of tags to show when collapsed
  const VISIBLE_TAGS_COUNT = 10;

  // Initialize search term from URL
  useEffect(() => {
    const queryTerm = searchParams?.get('q');
    if (queryTerm) {
      setSearchTerm(queryTerm);
    }
  }, [searchParams]);

  // Sort posts based on current sort field and direction
  const sortedPosts = React.useMemo(() => {
    // Create a map to deduplicate posts by slug
    const postMap = new Map<string, Post>();
    posts.forEach(post => {
      // Skip index posts that should be displayed as collections
      if (post.isIndex || (post.childPosts && post.childPosts.length > 0)) {
        return;
      }
      // Only keep the first occurrence of each slug
      if (!postMap.has(post.slug)) {
        postMap.set(post.slug, post);
      }
    });
    
    // Convert back to array and sort
    return Array.from(postMap.values()).sort((a, b) => {
      if (sortField === 'date') {
        const dateA = new Date(a.metadata.date || '').getTime();
        const dateB = new Date(b.metadata.date || '').getTime();
        return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
      } else {
        const titleA = a.metadata.title.toLowerCase();
        const titleB = b.metadata.title.toLowerCase();
        return sortDirection === 'asc'
          ? titleA.localeCompare(titleB)
          : titleB.localeCompare(titleA);
      }
    });
  }, [posts, sortField, sortDirection]);

  // Filter posts by search term
  const filteredPosts = React.useMemo(() => {
    let result = [...sortedPosts];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(post => {
        const titleMatch = post.metadata.title?.toLowerCase().includes(searchLower);
        const descriptionMatch = post.metadata.description?.toLowerCase().includes(searchLower);
        const contentMatch = post.content?.toLowerCase().includes(searchLower);
        const tagsMatch = post.metadata.tags?.some(tag => 
          tag.toLowerCase().includes(searchLower)
        );
        return titleMatch || descriptionMatch || contentMatch || tagsMatch;
      });
    }

    // Apply tag filters
    if (selectedTags.length > 0) {
      result = result.filter(post =>
        selectedTags.every(tag =>
          post.metadata.tags?.includes(tag)
        )
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      let valueA, valueB;
      if (sortField === 'date') {
        valueA = new Date(a.metadata.date || '').getTime();
        valueB = new Date(b.metadata.date || '').getTime();
      } else {
        valueA = a.metadata.title?.toLowerCase() || '';
        valueB = b.metadata.title?.toLowerCase() || '';
      }

      if (sortDirection === 'asc') {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });

    return result;
  }, [sortedPosts, searchTerm, selectedTags, sortField, sortDirection]);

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
    if (!loadMorePosts || !hasMore || noMorePosts) return;

    const observer = new IntersectionObserver(
      async (entries) => {
        const target = entries[0];
        if (target.isIntersecting && !loading) {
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
          } finally {
            setLoading(false);
          }
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = loadMoreRef.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
      observer.disconnect();
    };
  }, [loadMorePosts, hasMore, loading, noMorePosts]);

  const handleTagClick = useCallback((tagSlug: string) => {
    if (onTagSelected) {
      onTagSelected(tagSlug);
    }
  }, [onTagSelected]);

  const handleSort = useCallback((field: 'date' | 'title') => {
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

  useEffect(() => {
    if (filteredPosts.length > 0) {
      setDisplayedPosts(filteredPosts);
    }
  }, [filteredPosts]);

  return (
    <div className="w-full">
      <div className="sticky top-[var(--header-height)] z-10 bg-background border-b border-border py-4 mb-8">
        <div className="container flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-grow max-w-2xl w-full">
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus={!!searchParams?.get('q')}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSort('date')}
              className={`px-3 py-1.5 rounded-lg border border-border hover:bg-accent ${sortField === 'date' ? 'bg-accent' : ''}`}
            >
              Date {sortField === 'date' && (sortDirection === 'desc' ? '↓' : '↑')}
            </button>
            <button
              onClick={() => handleSort('title')}
              className={`px-3 py-1.5 rounded-lg border border-border hover:bg-accent ${sortField === 'title' ? 'bg-accent' : ''}`}
            >
              Title {sortField === 'title' && (sortDirection === 'desc' ? '↓' : '↑')}
            </button>
          </div>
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

      {/* Grid of posts */}
      <div className="container">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-12 md:gap-14">
          {displayedPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/${post.sectionId}/${post.slug}`}
              className="post-card"
            >
              <div className="image-container">
                {post.metadata.coverImage && (
                  <Image
                    src={typeof post.metadata.coverImage === 'string' ? post.metadata.coverImage : post.metadata.coverImage.url}
                    alt={typeof post.metadata.coverImage === 'string' ? '' : post.metadata.coverImage.alt || ''}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
              <div className="content">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {post.metadata.title}
                  </h3>
                  <p className="mt-3 text-base text-gray-500 dark:text-gray-400 line-clamp-3">
                    {post.metadata.description || post.excerpt}
                  </p>
                </div>
                <div className="mt-4">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(post.metadata.date)} · {post.metadata.readingTime || '5 min read'}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Load more trigger */}
        {!noMorePosts && (
          <div ref={loadMoreRef} className="col-span-full flex justify-center py-8">
            {loading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-white" />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
});

export default BlogGrid; 
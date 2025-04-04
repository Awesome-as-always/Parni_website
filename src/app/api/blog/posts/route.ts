import { NextRequest, NextResponse } from 'next/server';
import { getCachedAllContent, Post } from '@/lib/content';
import blogConfig from '@/lib/content/blog-config';
import { filterPostsByTags } from '@/lib/content/tags';
import { revalidatePath } from 'next/cache';

// Add caching headers
export const runtime = 'nodejs';

// Simple in-memory cache for recent requests
const CACHE_DURATION = 60 * 1000; // 1 minute cache
const requestCache = new Map<string, { data: any, timestamp: number }>();

export async function GET(request: NextRequest) {
  try {
    // Generate cache key from URL
    const url = request.nextUrl.toString();
    const cacheKey = url;
    
    // Check cache first
    const now = Date.now();
    const cachedResponse = requestCache.get(cacheKey);
    if (cachedResponse && now - cachedResponse.timestamp < CACHE_DURATION) {
      // Return cached response
      return NextResponse.json(cachedResponse.data, {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        }
      });
    }
    
    // Extract query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || blogConfig.postsPerPage.toString());
    
    // Add safeguards against invalid parameters
    if (isNaN(page) || page < 1 || isNaN(limit) || limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: 'Invalid pagination parameters' },
        { status: 400 }
      );
    }
    
    // Support both single tag and multiple tags
    const tag = searchParams.get('tag');
    const tags = searchParams.getAll('tags');
    
    // Combine single tag and multiple tags
    const allTags: string[] = [];
    if (tag) allTags.push(tag);
    if (tags.length > 0) allTags.push(...tags);
    
    // Get all posts
    const allPosts = await getCachedAllContent();
    
    // Filter posts by section inclusion/exclusion if configured
    let filteredPosts = allPosts;
    
    if (blogConfig.includeSections.length > 0) {
      filteredPosts = filteredPosts.filter(post => {
        const section = post.slug.split('/')[0];
        return blogConfig.includeSections.includes(section);
      });
    }
    
    if (blogConfig.excludeSections.length > 0) {
      filteredPosts = filteredPosts.filter(post => {
        const section = post.slug.split('/')[0];
        return !blogConfig.excludeSections.includes(section);
      });
    }
    
    // Filter out empty posts but keep index posts for better search coverage
    filteredPosts = filteredPosts.filter(post => 
      post.html && 
      post.html.length > 0
    );

    // If search query is provided, filter posts by search term
    const searchQuery = searchParams.get('search')?.toLowerCase();
    if (searchQuery) {
      const queryTerms = searchQuery.split(/\s+/);
      filteredPosts = filteredPosts.filter(post => {
        const searchableContent = [
          post.metadata.title,
          post.metadata.description,
          post.content,
          post.excerpt,
          ...(post.metadata.tags || []),
          post.slug.replace(/-/g, ' ')
        ].map(item => (item || '').toLowerCase());

        // All terms must match somewhere in the content
        return queryTerms.every(term => 
          searchableContent.some(content => content.includes(term))
        );
      });

      // Sort results by relevance
      filteredPosts = filteredPosts.sort((a, b) => {
        const scoreA = getSearchScore(a, queryTerms);
        const scoreB = getSearchScore(b, queryTerms);
        return scoreB - scoreA;
      });
    }
    
    // Filter by tags if provided
    if (allTags.length > 0) {
      // Use the filterPostsByTags helper from tags.ts
      filteredPosts = filterPostsByTags(filteredPosts, allTags);
    }
    
    // Sort posts by date (newest first by default)
    filteredPosts = filteredPosts.sort((a, b) => {
      const dateA = new Date(a.metadata.date || '').getTime();
      const dateB = new Date(b.metadata.date || '').getTime();
      return dateB - dateA;
    });
    
    // Calculate pagination
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedPosts = filteredPosts.slice(start, end);
    
    // Calculate total pages
    const totalPosts = filteredPosts.length;
    const totalPages = Math.ceil(totalPosts / limit);
    
    // Prepare response data
    const responseData = {
      posts: paginatedPosts,
      pagination: {
        page,
        limit,
        totalPosts,
        totalPages,
        hasMore: page < totalPages
      }
    };
    
    // Store in cache
    requestCache.set(cacheKey, {
      data: responseData,
      timestamp: now
    });
    
    // Convert entries to array and then iterate
    Array.from(requestCache.entries()).forEach(([key, value]) => {
      const now = Date.now();
      if (now - value.timestamp > CACHE_DURATION) {
        requestCache.delete(key);
      }
    });
    
    return NextResponse.json(responseData, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      }
    });
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog posts' },
      { status: 500 }
    );
  }
}

function getSearchScore(post: Post, queryTerms: string[]): number {
  let score = 0;
  const title = post.metadata.title.toLowerCase();
  const description = (post.metadata.description || '').toLowerCase();
  const tags = post.metadata.tags?.map(t => t.toLowerCase()) || [];

  for (const term of queryTerms) {
    // Title matches are most important
    if (title.includes(term)) score += 10;
    // Description and tag matches are next
    if (description.includes(term)) score += 5;
    if (tags.some(tag => tag.includes(term))) score += 5;
    // Content matches are least important
    if (post.content.toLowerCase().includes(term)) score += 1;
  }

  // Boost score for exact matches
  if (queryTerms.length > 1) {
    const fullQuery = queryTerms.join(' ');
    if (title.includes(fullQuery)) score += 15;
    if (description.includes(fullQuery)) score += 10;
    if (post.content.toLowerCase().includes(fullQuery)) score += 5;
  }

  return score;
} 
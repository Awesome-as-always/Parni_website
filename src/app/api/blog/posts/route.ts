import { NextRequest, NextResponse } from 'next/server';
import { getCachedAllContent } from '@/lib/content';
import blogConfig from '@/lib/content/blog-config';

// Force dynamic to avoid static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Get URL parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || blogConfig.postsPerPage.toString());
    const tags = url.searchParams.getAll('tags');
    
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
    
    // Filter out empty posts and index posts
    filteredPosts = filteredPosts.filter(post => 
      !post.isIndex && 
      post.html && 
      post.html.length > 0
    );

    // Filter by tags if provided
    if (tags && tags.length > 0) {
      filteredPosts = filteredPosts.filter(post => {
        const postTags = post.metadata.tags || [];
        return tags.some(tag => postTags.includes(tag));
      });
    }

    // Sort posts by date (newest first)
    filteredPosts = filteredPosts.sort((a, b) => {
      const dateA = new Date(a.metadata.date || '').getTime();
      const dateB = new Date(b.metadata.date || '').getTime();
      return dateB - dateA;
    });

    // Calculate pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedPosts = filteredPosts.slice(startIndex, endIndex);
    const totalPosts = filteredPosts.length;
    const hasMore = endIndex < totalPosts;
    
    return NextResponse.json({
      posts: paginatedPosts,
      pagination: {
        page,
        limit,
        totalPosts,
        hasMore
      }
    }, {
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
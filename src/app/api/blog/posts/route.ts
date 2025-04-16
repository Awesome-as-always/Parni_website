import { NextRequest, NextResponse } from 'next/server';
import { getCachedAllContent } from '@/lib/content';
import blogConfig from '@/lib/content/blog-config';

// Force dynamic to avoid static generation errors
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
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

    // Sort posts by date (newest first by default)
    filteredPosts = filteredPosts.sort((a, b) => {
      const dateA = new Date(a.metadata.date || '').getTime();
      const dateB = new Date(b.metadata.date || '').getTime();
      return dateB - dateA;
    });
    
    return NextResponse.json({
      posts: filteredPosts,
      totalPosts: filteredPosts.length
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
import { NextRequest, NextResponse } from 'next/server';
import { getCachedAllContent, Post } from '@/lib/content';
import blogConfig from '@/lib/content/blog-config';
import { filterPostsByTag } from '@/lib/content/tags';

export async function GET(request: NextRequest) {
  try {
    // Extract query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || blogConfig.postsPerPage.toString());
    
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
    
    // Filter out index posts and empty posts
    filteredPosts = filteredPosts.filter(post => 
      !post.isIndex && 
      post.html && 
      post.html.length > 0
    );
    
    // Filter by tags if provided
    if (allTags.length > 0) {
      // Filter posts that match ALL selected tags (AND logic)
      filteredPosts = filteredPosts.filter(post => {
        return allTags.every(tagSlug => {
          // Check if this post has this tag
          const postTags = [
            ...(post.metadata.tags || []),
            ...(post.metadata.categories || [])
          ].map(t => t.toLowerCase().replace(/\s+/g, '-'));
          
          return postTags.some(postTag => 
            postTag === tagSlug || postTag.replace(/_/g, '-') === tagSlug
          );
        });
      });
    }
    
    // Calculate pagination
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedPosts = filteredPosts.slice(start, end);
    
    // Calculate total pages
    const totalPosts = filteredPosts.length;
    const totalPages = Math.ceil(totalPosts / limit);
    
    return NextResponse.json({
      posts: paginatedPosts,
      pagination: {
        page,
        limit,
        totalPosts,
        totalPages,
        hasMore: page < totalPages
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
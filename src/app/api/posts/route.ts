import { NextResponse } from 'next/server';
import { getBlogPosts } from '@/lib/getBlogPosts';
import { logger } from '@/lib/logger';

export async function GET() {
  try {
    logger.debug('API: Fetching blog posts');
    const posts = await getBlogPosts();
    
    if (!posts || posts.length === 0) {
      logger.error('API: No blog posts found');
      return NextResponse.json({ error: 'No blog posts found' }, { status: 404 });
    }
    
    logger.debug(`API: Found ${posts.length} blog posts`);
    const rootIndex = posts.find(post => post.slug === 'blog/posts/index') || null;
    
    if (rootIndex) {
      logger.debug('API: Found root index post:', rootIndex.slug);
    } else {
      logger.warn('API: No root index post found');
    }
    
    return NextResponse.json({ 
      posts,
      rootIndex
    });
  } catch (error) {
    logger.error('API: Error fetching blog posts:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 
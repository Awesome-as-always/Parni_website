import { NextResponse } from 'next/server';
import { getAllPosts } from '@/lib/posts';

/**
 * Posts API endpoint
 * Returns lightweight post metadata for chat navigation and search
 */
export async function GET() {
  try {
    const posts = await getAllPosts();

    // Return only essential metadata for fuzzy search
    const metadata = posts.map(post => ({
      slug: post.slug,
      title: post.title,
      description: post.description || '',
      date: post.date,
      author: post.author,
      image: post.image,
    }));

    return NextResponse.json(metadata, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}

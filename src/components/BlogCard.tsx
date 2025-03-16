'use client';

import React from 'react';
import Link from 'next/link';
import { BlogPostProps } from '@/lib/getBlogPosts';
import { getBlogUrl } from '@/lib/urlUtils';
import SafeContent from './SafeContent';

// Helper function to create URL-friendly slugs
function createUrlFriendlySlug(slug: string): string {
  return slug.replace(/_/g, '-');
}

interface BlogCardProps {
  post: BlogPostProps;
  compact?: boolean;
}

const BlogCard: React.FC<BlogCardProps> = ({ post, compact = false }) => {
  // A post is a collection if it has child posts or is explicitly marked as collection
  const isCollection = post.childPosts?.length > 0 || post.displayStyle === 'collection';
  const postCount = post.childPosts?.length || 0;
  
  // Format date consistently between server and client
  const formattedDate = React.useMemo(() => {
    try {
      return new Date(post.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (e) {
      return '';
    }
  }, [post.date]);

  // Get URL-friendly blog URL
  const blogUrl = React.useMemo(() => {
    const url = getBlogUrl(post);
    return createUrlFriendlySlug(url);
  }, [post]);

  if (compact) {
    return (
      <Link href={blogUrl} className="block">
        <div className="p-4 hover:bg-gray-50 border-b">
          <h3 className="text-lg font-medium text-gray-900">{post.title || 'Untitled'}</h3>
          {post.excerpt && (
            <SafeContent 
              html={post.excerpt}
              className="text-sm text-gray-600 mt-1 line-clamp-2"
            />
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link href={blogUrl} className={`
      block bg-white dark:bg-black/30 rounded-xl 
      shadow-sm hover:shadow-md dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)]
      dark:hover:shadow-[0_8px_30px_rgba(0,0,0,0.3)]
      transition-all duration-200 h-full
      overflow-hidden
    `}>
      <div className="p-6 flex flex-col h-full">
        {/* Collection badge */}
        {isCollection && (
          <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Collection {postCount > 0 && `(${postCount} items)`}
          </div>
        )}
        
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{post.title || 'Untitled'}</h3>
        
        {post.excerpt && (
          <SafeContent 
            html={post.excerpt}
            className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3 flex-grow"
          />
        )}
        
        <div className="mt-auto pt-4 flex justify-between items-center text-sm text-gray-500 dark:text-gray-400">
          <span>{formattedDate}</span>
          
          {/* Categories */}
          {post.categories && post.categories.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {post.categories.slice(0, 2).map(category => (
                <span key={category} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                  {category}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default BlogCard; 
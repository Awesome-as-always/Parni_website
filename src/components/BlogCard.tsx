'use client';

import React from 'react';
import Link from 'next/link';
import { BlogPostProps } from '@/lib/getBlogPosts';
import { getBlogUrl } from '@/lib/urlUtils';
import SafeContent from './SafeContent';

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

  if (compact) {
    return (
      <Link href={getBlogUrl(post)} className="block">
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
    <Link href={getBlogUrl(post)} className={`
      block bg-white dark:bg-black/30 rounded-xl 
      shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] 
      hover:shadow-lg dark:hover:shadow-[0_8px_30px_rgba(59,130,246,0.3)] 
      transition-all duration-300 h-[400px]
      transform hover:-translate-y-1 hover:scale-[1.02]
      backdrop-blur-sm
      ${isCollection ? 'border-2 border-blue-100 dark:border-blue-500/30 bg-gradient-to-br from-blue-50/50 dark:from-blue-500/5 to-transparent' : ''}
    `}>
      <div className="p-6 h-full flex flex-col">
        <div className="flex-grow">
          {post.categories?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.categories.map((category, index) => (
                <span
                  key={`${post.slug}-${category}-${index}`}
                  className="px-3 py-1 text-xs font-medium rounded-full 
                    bg-blue-100 dark:bg-blue-500/10 
                    text-blue-800 dark:text-blue-300
                    shadow-sm dark:shadow-[0_0_10px_rgba(59,130,246,0.2)]
                    border border-blue-200 dark:border-blue-500/20"
                >
                  {category}
                </span>
              ))}
            </div>
          )}

          {isCollection && postCount > 0 && (
            <div className="text-sm text-blue-600 dark:text-blue-300/80 mb-3 font-medium">
              {postCount} posts
            </div>
          )}

          <h2 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white 
            group-hover:text-blue-600 dark:group-hover:text-blue-300 
            transition-colors line-clamp-2 font-display">
            {post.title || 'Untitled'}
          </h2>

          <div className="prose prose-sm text-gray-600 dark:text-gray-300 
            dark:prose-invert">
            {post.excerpt ? (
              <SafeContent 
                html={post.excerpt}
                className="line-clamp-3"
              />
            ) : (
              <p className="text-gray-400 dark:text-gray-500 italic">No preview available</p>
            )}
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700/30">
          <div className="flex items-center justify-between">
            <time className="text-sm text-gray-500 dark:text-gray-400">
              {formattedDate}
            </time>
            <span className="text-sm font-medium text-blue-600 dark:text-blue-300 
              hover:text-blue-800 dark:hover:text-blue-200
              transition-colors group-hover:translate-x-1 inline-flex items-center">
              {isCollection ? 'Browse posts' : 'Read more'}
              <svg className="w-4 h-4 ml-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BlogCard; 
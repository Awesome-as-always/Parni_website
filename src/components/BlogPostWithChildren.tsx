import React from 'react';
import Link from 'next/link';
import { BlogPostProps } from '@/lib/getBlogPosts';
import BlogCard from './BlogCard';
import SocialShare from './SocialShare';
import ErrorBoundary from './ErrorBoundary';

interface BlogPostWithChildrenProps {
  post: BlogPostProps;
  childPosts: BlogPostProps[];
}

const BlogPostWithChildren: React.FC<BlogPostWithChildrenProps> = ({ post, childPosts }) => {
  return (
    <div className="space-y-8">
      {/* Main post content */}
      <article className="prose max-w-none relative">
        <h1>{post.title}</h1>
        <div className="flex flex-wrap gap-2 my-4">
          {post.categories?.map((category) => (
            <span
              key={category}
              className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full"
            >
              {category}
            </span>
          ))}
        </div>
        
        {/* Add SocialShare component */}
        <ErrorBoundary fallback={<div>Error loading social share</div>}>
          <SocialShare 
            title={post.title || "Untitled Post"} 
            description={post.excerpt}
            tags={post.tags}
          />
        </ErrorBoundary>
        
        <div dangerouslySetInnerHTML={{ __html: post.htmlContent }} />
      </article>

      {/* Child posts section */}
      {childPosts.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {childPosts.map((childPost) => (
              <BlogCard key={childPost.slug} post={childPost} />
            ))}
          </div>
        </section>
      )}

      {/* Navigation */}
      {post.parentSlug && (
        <div className="mt-8 pt-4 border-t">
          <Link
            href={`/${post.parentSlug}`}
            className="text-blue-600 hover:text-blue-800 flex items-center mb-6"
          >
            ← Back to parent article
          </Link>
        </div>
      )}
    </div>
  );
};

export default BlogPostWithChildren; 
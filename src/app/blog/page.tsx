import { Metadata } from 'next';
import { getCachedAllContent } from '@/lib/content';
import blogConfig from '@/lib/content/blog-config';
import { getAllTags } from '@/lib/content/tags';
import dynamic from 'next/dynamic';

// Dynamically import client components
const BlogGridClient = dynamic(() => import('@/components/BlogGridClient'), { ssr: true });

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

export const metadata: Metadata = {
  title: blogConfig.title,
  description: blogConfig.description,
  openGraph: {
    title: blogConfig.title,
    description: blogConfig.description,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: blogConfig.title,
    description: blogConfig.description,
  },
};

export default async function BlogPage() {
  // Check if the custom blog page is enabled
  if (!blogConfig.enabled) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">{blogConfig.title}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{blogConfig.description}</p>
        </div>
        <div className="mt-12 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            The blog page is currently disabled. Please check back later.
          </p>
        </div>
      </div>
    );
  }

  // Fetch initial posts and tags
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
  
  // Sort posts by date (newest first)
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    const dateA = new Date(a.metadata.date || '').getTime();
    const dateB = new Date(b.metadata.date || '').getTime();
    return dateB - dateA;
  });
  
  // Get initial page of posts
  const initialPosts = sortedPosts.slice(0, blogConfig.postsPerPage);
  
  // Get tags if enabled
  const tags = blogConfig.enableTags ? getAllTags(filteredPosts) : [];
  
  // Calculate if there are more posts
  const hasMoreInitial = initialPosts.length < sortedPosts.length;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">{blogConfig.title}</h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">{blogConfig.description}</p>
      </div>
      
      <div className="max-w-6xl mx-auto">
        <BlogGridClient 
          initialPosts={initialPosts}
          tags={tags}
          hasMoreInitial={hasMoreInitial}
        />
      </div>
    </div>
  );
} 
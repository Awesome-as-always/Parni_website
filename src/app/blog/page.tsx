import { Metadata } from 'next';
import { getCachedAllContent } from '@/lib/content';
import blogConfig from '@/lib/content/blog-config';
import { getAllTags } from '@/lib/content/tags';
import dynamic from 'next/dynamic';
import { loadConfig } from '@/lib/content/resolver';

// Dynamically import client components with loading state
const BlogGridClient = dynamic(() => import('@/components/BlogGridClient'), {
  ssr: true,
  loading: () => (
    <div className="py-10 flex justify-center items-center">
      <div className="animate-pulse flex space-x-4">
        <div className="h-6 w-6 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="h-6 w-6 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="h-6 w-6 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
      </div>
    </div>
  )
});

// Force dynamic rendering to avoid stale cache issues
export const dynamic = 'force-dynamic';
export const revalidate = 0; // Disable ISR caching

export async function generateMetadata(): Promise<Metadata> {
  const config = await loadConfig();
  const { site } = config;

  return {
    title: 'Blog',
    description: `Latest blog posts by ${site.title}`,
    openGraph: {
      title: 'Blog',
      description: `Latest blog posts by ${site.title}`,
      url: '/blog',
      siteName: site.title,
      images: [
        {
          url: '/images/default-blog.jpg',
          width: 1200,
          height: 630,
          alt: 'Blog',
        },
      ],
      type: 'article',
      locale: site.social.openGraph.locale,
    },
    twitter: {
      card: site.social.twitter.card,
      title: 'Blog',
      description: `Latest blog posts by ${site.title}`,
      images: ['/images/default-blog.jpg'],
      creator: site.social.twitter.handle,
    },
  };
}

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

  try {
    // Fetch initial posts and tags
    const allPosts = await getCachedAllContent();
    
    // Log diagnostic information in production
    if (process.env.NODE_ENV === 'production') {
      console.log(`[Blog Page] Loaded ${allPosts.length} total posts`);
      const blogPosts = allPosts.filter(post => post.slug.startsWith('blog/'));
      console.log(`[Blog Page] Found ${blogPosts.length} posts in blog section`);
    }
    
    // Check if we have any posts at all
    if (allPosts.length === 0) {
      console.warn('[Blog Page] No posts found - content directory may be empty or inaccessible');
      return (
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">{blogConfig.title}</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">{blogConfig.description}</p>
          </div>
          <div className="mt-12 text-center bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-lg">
            <h2 className="text-xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">No Blog Posts Found</h2>
            <p className="text-gray-700 dark:text-gray-300">
              The blog is currently empty. Please check that content files exist in the docs directory.
            </p>
          </div>
        </div>
      );
    }
    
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
    
    // Check if we have any filtered posts
    if (filteredPosts.length === 0) {
      console.warn('[Blog Page] No posts after filtering - all posts may be index posts or empty');
      return (
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">{blogConfig.title}</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">{blogConfig.description}</p>
          </div>
          <div className="mt-12 text-center bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-lg">
            <h2 className="text-xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">No Blog Posts Available</h2>
            <p className="text-gray-700 dark:text-gray-300">
              No blog posts match the current filter criteria. {allPosts.length > 0 ? `Found ${allPosts.length} total posts, but none are valid blog posts.` : ''}
            </p>
          </div>
        </div>
      );
    }
    
    // Sort posts by date (newest first)
    const sortedPosts = [...filteredPosts].sort((a, b) => {
      const dateA = new Date(a.metadata.date || '').getTime();
      const dateB = new Date(b.metadata.date || '').getTime();
      return dateB - dateA;
    });
    
    // Get initial page of posts
    const initialPosts = sortedPosts.slice(0, blogConfig.postsPerPage);
    
    // Get tags if enabled (limit to tags that have posts and meet minimum frequency)
    const tags = blogConfig.enableTags ? getAllTags(filteredPosts, blogConfig.minTagFrequency) : [];
    
    // Calculate if there are more posts
    const hasMoreInitial = initialPosts.length < sortedPosts.length;

    return (
      <div className="container mx-auto px-4 py-12 mt-2 sm:mt-6">
        <div className="text-center mb-12">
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
  } catch (error) {
    console.error('Error rendering blog page:', error);
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">{blogConfig.title}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{blogConfig.description}</p>
        </div>
        <div className="mt-12 text-center bg-red-50 dark:bg-red-900/20 p-6 rounded-lg">
          <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">Error Loading Blog</h2>
          <p className="text-gray-700 dark:text-gray-300">
            There was a problem loading the blog content. Please try refreshing the page.
          </p>
          {process.env.NODE_ENV === 'development' && (
            <pre className="mt-4 text-left text-sm bg-gray-100 dark:bg-gray-800 p-4 rounded overflow-auto">
              {error instanceof Error ? error.message : String(error)}
            </pre>
          )}
        </div>
      </div>
    );
  }
} 
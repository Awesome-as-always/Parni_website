import { Metadata } from 'next';
import { getCachedAllContent } from '@/lib/content';
import blogConfig from '@/lib/content/blog-config';
import { getAllTags } from '@/lib/content/tags';
import dynamicImport from 'next/dynamic';
import { prepareCollectionRenderData } from '@/lib/content/collectionRenderer';
import CollectionDisplay from '@/components/CollectionDisplay';
import { resolveImagePath } from '@/lib/imageUtils';

// Dynamically import client components with loading state
const BlogGridClient = dynamicImport(() => import('@/components/BlogGridClient'), {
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

// Force dynamic rendering - no static generation
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Blog',
    description: blogConfig.description,
    openGraph: {
      title: 'Blog',
      description: blogConfig.description,
      url: '/blog',
      type: 'article',
    },
    twitter: {
      card: 'summary',
      title: 'Blog',
      description: blogConfig.description,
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

  // Always show debug info at the top, even before try/catch
  let allPosts: any[] = [];
  let errorMessage: string | null = null;
  
  try {
    // Fetch initial posts and tags
    allPosts = await getCachedAllContent();
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[Blog Page] Error loading posts:', error);
  }
  
  // Always show debug info in production to diagnose the issue
  const blogSectionPosts = allPosts.filter((p: any) => p?.slug?.startsWith('blog/'));
  const debugInfo = {
    nodeEnv: process.env.NODE_ENV,
    contentDir: process.env.CONTENT_DIRECTORY || 'not set',
    cwd: process.cwd(),
    error: errorMessage,
    totalPosts: allPosts.length,
    blogSectionPosts: blogSectionPosts.length,
    sampleBlogSlugs: blogSectionPosts.slice(0, 5).map((p: any) => p?.slug),
    sampleAllSlugs: allPosts.slice(0, 5).map((p: any) => p?.slug),
  };
  
  // Log to console always
  console.log('[Blog Page] Debug:', JSON.stringify(debugInfo, null, 2));
  
  // Show debug box at the very top, always
  const debugBox = (
    <div className="container mx-auto px-4 py-4">
      <div className="max-w-6xl mx-auto mb-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-sm border-2 border-purple-300 dark:border-purple-700">
        <p className="font-semibold mb-2 text-purple-800 dark:text-purple-200">🔍 Debug Info (Always Visible):</p>
        <pre className="text-xs overflow-auto bg-white dark:bg-gray-800 p-2 rounded">{JSON.stringify(debugInfo, null, 2)}</pre>
      </div>
    </div>
  );

  try {
    
    // Check if we have any posts at all
    if (allPosts.length === 0) {
      return (
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">{blogConfig.title}</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">{blogConfig.description}</p>
          </div>
          <div className="mt-12 text-center bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-lg">
            <h2 className="text-xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">No Blog Posts Found</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              The blog is currently empty. Please check that content files exist in the docs directory.
            </p>
            <div className="text-left text-sm bg-white dark:bg-gray-800 p-4 rounded mt-4">
              <p className="mb-2"><strong>Debug Info:</strong></p>
              <pre className="text-xs overflow-auto">{JSON.stringify(debugInfo, null, 2)}</pre>
            </div>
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
    // Note: Only filter out index posts, not posts without HTML (they might be loading)
    filteredPosts = filteredPosts.filter(post => {
      // Skip index posts
      if (post.isIndex) return false;
      // Skip posts without HTML content
      if (!post.html || post.html.length === 0) return false;
      // Skip draft posts
      if (post.metadata.draft === true) return false;
      return true;
    });
    
    // Check if we have any filtered posts
    if (filteredPosts.length === 0) {
      const blogPostsBeforeFilter = allPosts.filter(p => p.slug?.startsWith('blog/'));
      const indexPosts = blogPostsBeforeFilter.filter(p => p.isIndex);
      const emptyPosts = blogPostsBeforeFilter.filter(p => !p.html || p.html.length === 0);
      const draftPosts = blogPostsBeforeFilter.filter(p => p.metadata.draft === true);
      
      // If we have blog posts but they're all filtered out, show debug info
      // Otherwise, fall back to standard section renderer
      if (blogPostsBeforeFilter.length > 0) {
        return (
          <div className="container mx-auto px-4 py-12">
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-4">{blogConfig.title}</h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">{blogConfig.description}</p>
            </div>
            <div className="mt-12 text-center bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-lg">
              <h2 className="text-xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">No Blog Posts Available</h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                No blog posts match the current filter criteria.
              </p>
              <div className="text-left text-sm bg-white dark:bg-gray-800 p-4 rounded mt-4">
                <p className="mb-2"><strong>Debug Info:</strong></p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Total posts loaded: {allPosts.length}</li>
                  <li>Blog section posts: {blogPostsBeforeFilter.length}</li>
                  <li>Index posts (filtered out): {indexPosts.length}</li>
                  <li>Empty posts (filtered out): {emptyPosts.length}</li>
                  <li>Draft posts (filtered out): {draftPosts.length}</li>
                  <li>Posts after filtering: {filteredPosts.length}</li>
                </ul>
              </div>
            </div>
          </div>
        );
      }
      
      // If no blog posts at all, fall back to standard section renderer
      // This will show the blog index page using the standard collection display
      const renderData = await prepareCollectionRenderData('blog');
      
      // Show debug info even when falling back to standard renderer
      return (
        <>
          {debugBox}
          <div className="container mx-auto px-4 py-4">
            <div className="max-w-6xl mx-auto mb-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg text-sm border-2 border-red-300 dark:border-red-700">
              <p className="font-semibold mb-2 text-red-800 dark:text-red-200">⚠️ Debug Info - No Blog Posts Found:</p>
              <pre className="text-xs overflow-auto bg-white dark:bg-gray-800 p-2 rounded">{JSON.stringify({
                totalPosts: allPosts.length,
                blogSectionPosts: blogPostsBeforeFilter.length,
                sampleAllSlugs: allPosts.slice(0, 10).map(p => p.slug),
                sampleBlogSlugs: blogPostsBeforeFilter.slice(0, 10).map(p => ({
                  slug: p.slug,
                  isIndex: p.isIndex,
                  hasHtml: !!p.html && p.html.length > 0,
                  isDraft: p.metadata.draft === true,
                  hasDate: !!p.metadata.date,
                  hasTitle: !!p.metadata.title
                })),
                filteredOut: {
                  index: indexPosts.length,
                  empty: emptyPosts.length,
                  draft: draftPosts.length,
                },
                renderDataItems: renderData.items.length
              }, null, 2)}</pre>
            </div>
          </div>
          {renderData.indexPost && (
            <CollectionDisplay
              indexPost={renderData.indexPost}
              items={renderData.items}
              section={renderData.section}
              breadcrumbPath={renderData.breadcrumbPath}
              defaultViewType="cards"
              getImagePath={resolveImagePath}
            />
          )}
        </>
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

    // Always show debug info
    const blogPostsBeforeFilter = allPosts.filter(p => p.slug?.startsWith('blog/'));
    const finalDebugInfo = {
      ...debugInfo,
      filteredCount: filteredPosts.length,
      initialCount: initialPosts.length,
      blogPostsBeforeFilter: blogPostsBeforeFilter.length,
      filteredOut: {
        index: blogPostsBeforeFilter.filter(p => p.isIndex).length,
        empty: blogPostsBeforeFilter.filter(p => !p.html || p.html.length === 0).length,
        draft: blogPostsBeforeFilter.filter(p => p.metadata.draft === true).length,
      }
    };

    return (
      <>
        {debugBox}
        <div className="container mx-auto px-4 py-12 mt-2 sm:mt-6">
          <div className="text-center mb-12">
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">{blogConfig.description}</p>
          </div>
          
          <div className="max-w-6xl mx-auto mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm">
            <p className="font-semibold mb-2">Debug Info:</p>
            <pre className="text-xs overflow-auto bg-white dark:bg-gray-800 p-2 rounded">{JSON.stringify(finalDebugInfo, null, 2)}</pre>
          </div>
        
        <div className="max-w-6xl mx-auto">
          <BlogGridClient 
            initialPosts={initialPosts}
            tags={tags}
            hasMoreInitial={hasMoreInitial}
            />
          </div>
        </div>
      </>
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
          <pre className="mt-4 text-left text-sm bg-gray-100 dark:bg-gray-800 p-4 rounded overflow-auto">
            {error instanceof Error ? error.message : String(error)}
            {error instanceof Error && error.stack && (
              <details className="mt-2">
                <summary className="cursor-pointer">Stack trace</summary>
                <pre className="mt-2 text-xs">{error.stack}</pre>
              </details>
            )}
          </pre>
        </div>
      </div>
    );
  }
} 